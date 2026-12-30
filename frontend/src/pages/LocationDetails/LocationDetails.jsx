import { useEffect, useMemo, useState } from 'react';
import { addDays, differenceInCalendarDays, format as formatDate } from 'date-fns';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CleaningServicesOutlined,
  EventAvailableOutlined,
  HomeOutlined,
  VpnKeyOutlined
} from '../../components/Icons/Icons';
import PageLayout from '../../components/PageLayout/PageLayout';
import { useAuth } from '../../context/AuthContextState';
import defaultHostPhoto from '../../assets/images/profile.jpg';
import { getListingImages, getSleepImages } from '../../data/listingImages';
import api from '../../services/api';
import { countLabel, nightsBetween, parseDate } from '../../utils/format';
import DetailsAmenities from './DetailsAmenities';
import DetailsGallery from './DetailsGallery';
import DetailsReviews from './DetailsReviews';
import HostSection from './HostSection';
import PoliciesSection from './PoliciesSection';
import ReservationPopup from './ReservationPopup';
import ReserveCard from './ReserveCard';
import StayCalendars from './StayCalendars';
import './LocationDetails.css';

const MAX_RANGE_DAYS = 365;

function disabledDatesFromRanges(bookedRanges, startOffset, includeEnd = false) {
  const disabled = [];
  bookedRanges.forEach(({ checkIn, checkOut }) => {
    const start = parseDate(checkIn);
    const end = parseDate(checkOut);
    if (!start || !end) return;

    const days = Math.min(differenceInCalendarDays(end, start), MAX_RANGE_DAYS);
    const lastDay = days + (includeEnd ? 1 : 0);
    for (let day = startOffset; day < lastDay; day += 1) {
      disabled.push(addDays(start, day));
    }
  });
  return disabled;
}

function LocationDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [listingState, setListingState] = useState({
    id: null,
    listing: null,
    error: '',
    loading: true
  });
  const [bookedState, setBookedState] = useState({ id: null, ranges: [] });
  const [confirmed, setConfirmed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [bookingError, setBookingError] = useState('');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(Number(searchParams.get('guests') || 0));

  // Derive the current listing's loading state from the route id without an effect render.
  const loading = listingState.id !== id || listingState.loading;
  const listing = listingState.id === id ? listingState.listing : null;
  const error = listingState.id === id ? listingState.error : '';
  const bookedRanges = useMemo(
    () => (bookedState.id === id ? bookedState.ranges : []),
    [bookedState, id]
  );

  useEffect(() => {
    let active = true;

    api
      .get(`/accommodations/${id}`)
      .then((response) => {
        if (active) {
          setListingState({ id, listing: response.data.accommodation, error: '', loading: false });
        }
      })
      .catch((err) => {
        if (active) {
          setListingState({
            id,
            listing: null,
            error: err.response?.data?.message || 'Listing not found.',
            loading: false
          });
        }
      });

    const today = formatDate(new Date(), 'yyyy-MM-dd');
    const endDate = formatDate(addDays(new Date(), 90), 'yyyy-MM-dd');
    api
      .get(`/accommodations/${id}/availability`, { params: { from: today, to: endDate } })
      .then((response) => {
        if (active) setBookedState({ id, ranges: response.data.bookedRanges || [] });
      })
      .catch(() => {});

    return () => {
      active = false;
    };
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

  const disabledCheckIn = useMemo(
    () => disabledDatesFromRanges(bookedRanges, 0),
    [bookedRanges]
  );
  // Checkout day can equal the next guest's check-in day, so shift the blocked window by 1.
  const disabledCheckOut = useMemo(
    () => disabledDatesFromRanges(bookedRanges, 1),
    [bookedRanges]
  );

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
    setBookingError('');
    setConfirmed(false);

    if (!user) {
      navigate('/login');
      return;
    }
    if (!checkIn || !checkOut || nights < 1) {
      setBookingError('Please choose valid check-in and check-out dates.');
      return;
    }
    if (!guests || guests < 1 || guests > listing.guests) {
      setBookingError(`Please choose between 1 and ${listing.guests} guests.`);
      return;
    }

    setSubmitting(true);
    try {
      await api.post('/reservations', {
        accommodation: listing._id,
        checkIn,
        checkOut,
        guests
      });
      setConfirmed(true);
      setBookedState((current) =>
        current.id === id
          ? { ...current, ranges: [...current.ranges, { checkIn, checkOut }] }
          : current
      );
    } catch (err) {
      setBookingError(err.response?.data?.message || 'Could not complete the reservation.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || (!listing && !error)) {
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
  const hostName = listing.host?.name || 'Host';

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
              disabledCheckIn={disabledCheckIn}
              disabledCheckOut={disabledCheckOut}
            />
            <DetailsReviews listing={listing} />
            <HostSection
              hostName={hostName}
              hostPhoto={defaultHostPhoto}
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
            error={error || bookingError}
            submitting={submitting}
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
