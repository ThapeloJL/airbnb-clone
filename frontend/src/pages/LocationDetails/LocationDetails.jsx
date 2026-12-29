import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CleaningServicesOutlined,
  EventAvailableOutlined,
  HomeOutlined,
  VpnKeyOutlined
} from '../../components/Icons/Icons';
import PageLayout from '../../components/PageLayout/PageLayout';
import { useAuth } from '../../context/AuthContextState';
import { getHostProfile } from '../../data/hostProfiles';
import { getListingImages, getSleepImages } from '../../data/listingImages';
import api from '../../services/api';
import { countLabel, nightsBetween } from '../../utils/format';
import DetailsAmenities from './DetailsAmenities';
import DetailsGallery from './DetailsGallery';
import DetailsReviews from './DetailsReviews';
import HostSection from './HostSection';
import PoliciesSection from './PoliciesSection';
import ReservationPopup from './ReservationPopup';
import ReserveCard from './ReserveCard';
import StayCalendars from './StayCalendars';
import './LocationDetails.css';

function LocationDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || 0));

  useEffect(() => {
    api
      .get(`/accommodations/${id}`)
      .then((response) => setListing(response.data.accommodation))
      .catch((err) => {
        setError(err.response?.data?.message || 'Listing not found.');
      });
  }, [id]);

  useEffect(() => {
    if (!confirmed) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setConfirmed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmed]);

  const nights = nightsBetween(checkIn, checkOut);

  const costs = useMemo(() => {
    if (!listing) return null;
    const subtotal = listing.price * nights;
    const discount =
      nights >= 3 ? subtotal * ((listing.discount || 0) / 100) : 0;
    const cleaningFee = listing.cleaningFee || 0;
    const serviceFee = listing.serviceFee || 0;
    return {
      subtotal,
      discount,
      cleaningFee,
      serviceFee,
      total: subtotal - discount + cleaningFee + serviceFee
    };
  }, [listing, nights]);

  const reserve = async () => {
    setError('');
    setConfirmed(false);

    if (!user) {
      navigate('/login');
      return;
    }
    if (!checkIn || !checkOut || nights < 1) {
      setError('Please choose valid check-in and check-out dates.');
      return;
    }
    if (!guests || guests < 1) {
      setError('Please choose at least 1 guest.');
      return;
    }

    try {
      await api.post('/reservations', {
        accommodation: listing._id,
        checkIn,
        checkOut,
        guests
      });
      setConfirmed(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not complete the reservation.');
    }
  };

  if (!listing && !error) {
    return (
      <PageLayout>
        <main className="page_main">Loading listing...</main>
      </PageLayout>
    );
  }

  if (error && !listing) {
    return (
      <PageLayout>
        <main className="page_main">
          <div className="feedback feedback_error">{error}</div>
        </main>
      </PageLayout>
    );
  }

  const images = getListingImages(listing);
  const sleepImages = getSleepImages(listing);
  const { name: hostName, photo: hostPhoto } = getHostProfile(listing);

  return (
    <PageLayout>
      <main className="page_main details_page">
        <h1>{listing.title}</h1>
        <p className="details_sub">
          {listing.rating || 0} ★ · {listing.reviews || 0} reviews
        </p>

        <DetailsGallery images={images} title={listing.title} />

        <section className="details_layout">
          <div className="details_left">
            <h2>Hosted by {hostName}</h2>
            <p className="details_facts">
              {countLabel(listing.guests, 'guest', 'guests')} · {listing.type} ·{' '}
              {countLabel(listing.bedrooms, 'room', 'rooms')} ·{' '}
              {countLabel(listing.bathrooms, 'bath', 'baths')}
            </p>

            <ul className="details_highlights">
              <li>
                <HomeOutlined />
                <div>
                  <strong>{listing.type}</strong>
                  <p>You'll have this place to yourself.</p>
                </div>
              </li>
              <li>
                <CleaningServicesOutlined />
                <div>
                  <strong>Enhanced Cleaning</strong>
                  <p>This host committed to Airbnb's enhanced cleaning process.</p>
                </div>
              </li>
              <li>
                <VpnKeyOutlined />
                <div>
                  <strong>Self Check-in</strong>
                  <p>Check yourself in with the lockbox.</p>
                </div>
              </li>
              <li>
                <EventAvailableOutlined />
                <div>
                  <strong>Free Cancellation</strong>
                  <p>Cancel before check-in for a full refund.</p>
                </div>
              </li>
            </ul>

            <section className="details_section details_description">
              <h2>Description</h2>
              <p>
                {listing.description ||
                  `${listing.title} is a ${listing.type.toLowerCase()} in ${listing.location}, with space for ${countLabel(listing.guests, 'guest', 'guests')}.`}
              </p>
            </section>

            {sleepImages.length > 0 && (
              <section className="details_section details_sleep">
                <h2>Where you'll sleep</h2>
                <div className="details_sleep_grid">
                  {sleepImages.map((roomImage, index) => {
                    const label = listing.bedrooms
                      ? `Bedroom ${index + 1}`
                      : 'Studio';
                    return (
                      <article
                        className="details_sleep_card"
                        key={`bedroom-${index}`}
                      >
                        <img src={roomImage} alt={label} />
                        <h3>{label}</h3>
                        <p>1 bed</p>
                      </article>
                    );
                  })}
                </div>
              </section>
            )}
            <DetailsAmenities amenities={listing.amenities} />
            <StayCalendars
              location={listing.location}
              nights={nights}
              checkIn={checkIn}
              checkOut={checkOut}
              onCheckIn={setCheckIn}
              onCheckOut={setCheckOut}
            />
            <DetailsReviews listing={listing} />
            <HostSection
              hostName={hostName}
              hostPhoto={hostPhoto}
              reviews={listing.reviews}
            />
            <PoliciesSection />
          </div>

          <ReserveCard
            listing={listing}
            checkIn={checkIn}
            checkOut={checkOut}
            guests={guests}
            nights={nights}
            costs={costs}
            error={error}
            onCheckIn={setCheckIn}
            onCheckOut={setCheckOut}
            onGuests={setGuests}
            onReserve={reserve}
          />
        </section>

        {confirmed && (
          <ReservationPopup
            listing={listing}
            checkIn={checkIn}
            checkOut={checkOut}
            guests={guests}
            total={costs.total}
            onClose={() => setConfirmed(false)}
            onViewReservations={() => {
              setConfirmed(false);
              navigate('/reservations');
            }}
          />
        )}
      </main>
    </PageLayout>
  );
}

export default LocationDetails;
