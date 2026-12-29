import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ListingCard from '../../components/ListingCard/ListingCard';
import PageLayout from '../../components/PageLayout/PageLayout';
import { LOCATIONS } from '../../data/constants';
import api from '../../services/api';
import './Location.css';

function Location() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cityParam = searchParams.get('city') || '';
  const selectedCity =
    !cityParam || cityParam.toLowerCase() === 'all' ? '' : cityParam;
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const selectedGuests = searchParams.get('guests') || '';

  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadListings = async () => {
      setLoading(true);
      setError('');

      try {
        const params = { limit: 50 };
        if (selectedCity) params.location = selectedCity;
        if (checkIn) params.checkIn = checkIn;
        if (checkOut) params.checkOut = checkOut;
        if (selectedGuests) params.guests = selectedGuests;

        const response = await api.get('/accommodations', { params });
        setListings(response.data.accommodations || []);
      } catch (requestError) {
        setError(
          requestError.response?.data?.message || 'Could not load locations.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadListings();
  }, [selectedCity, selectedGuests, checkIn, checkOut]);

  const handleLocationChange = (event) => {
    const city = event.target.value;
    const params = {};
    if (city) params.city = city;
    if (checkIn) params.checkIn = checkIn;
    if (checkOut) params.checkOut = checkOut;
    if (selectedGuests) params.guests = selectedGuests;
    setSearchParams(params);
  };

  const stayText = listings.length === 1 ? 'stay' : 'stays';
  const title = selectedCity
    ? `${listings.length} ${stayText} in ${selectedCity}`
    : `${listings.length} ${stayText} in all locations`;

  return (
    <PageLayout>
      <main className="location">
        <div className="location_header">
          <div>
            <h1>{title}</h1>
            <p>Explore stays across South Africa.</p>
          </div>

          <select value={selectedCity} onChange={handleLocationChange}>
            <option value="">All Locations</option>
            {LOCATIONS.map((location) => (
              <option key={location} value={location}>
                {location}
              </option>
            ))}
          </select>
        </div>

        {loading && <p className="location_message">Loading stays...</p>}

        {error && (
          <p className="location_message location_error">{error}</p>
        )}

        {!loading && !error && listings.length === 0 && (
          <p className="location_message">No stays found.</p>
        )}

        {!loading && !error && listings.length > 0 && (
          <section className="location_grid">
            {listings.map((listing) => (
              <ListingCard key={listing._id} listing={listing} />
            ))}
          </section>
        )}
      </main>
    </PageLayout>
  );
}

export default Location;
