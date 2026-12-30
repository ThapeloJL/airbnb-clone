import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ListingCard from '../../components/ListingCard/ListingCard';
import PageLayout from '../../components/PageLayout/PageLayout';
import { LOCATIONS } from '../../data/constants';
import api from '../../services/api';
import { getApiError } from '../../utils/apiError';
import './Location.css';

const PAGE_SIZE = 50;

function Location() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cityParam = searchParams.get('city') || '';
  const selectedCity =
    !cityParam || cityParam.toLowerCase() === 'all' ? '' : cityParam;
  const checkIn = searchParams.get('checkIn') || '';
  const checkOut = searchParams.get('checkOut') || '';
  const selectedGuests = searchParams.get('guests') || '';
  const pageParam = Math.max(Number.parseInt(searchParams.get('page') || '1', 10) || 1, 1);

  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadListings = async () => {
      setLoading(true);
      setError('');

      try {
        const params = { page: pageParam, limit: PAGE_SIZE };
        if (selectedCity) params.location = selectedCity;
        if (checkIn) params.checkIn = checkIn;
        if (checkOut) params.checkOut = checkOut;
        if (selectedGuests) params.guests = selectedGuests;

        const response = await api.get('/accommodations', { params });
        if (active) {
          setListings(response.data.accommodations || []);
          setTotal(response.data.total ?? (response.data.accommodations || []).length);
          setPages(response.data.pages || 1);
        }
      } catch (requestError) {
        console.error('Could not load accommodations:', requestError);
        if (active) setError(getApiError(requestError, 'Could not load locations.'));
      } finally {
        if (active) setLoading(false);
      }
    };

    loadListings();
    return () => {
      active = false;
    };
  }, [selectedCity, selectedGuests, checkIn, checkOut, pageParam]);

  const handleLocationChange = (event) => {
    const city = event.target.value;
    const params = {};
    if (city) params.city = city;
    if (checkIn) params.checkIn = checkIn;
    if (checkOut) params.checkOut = checkOut;
    if (selectedGuests) params.guests = selectedGuests;
    setSearchParams(params);
  };

  const goToPage = (nextPage) => {
    const params = new URLSearchParams(searchParams);
    if (nextPage <= 1) params.delete('page');
    else params.set('page', String(nextPage));
    setSearchParams(params);
  };

  const stayText = total === 1 ? 'stay' : 'stays';
  const title = selectedCity
    ? `${total} ${stayText} in ${selectedCity}`
    : `${total} ${stayText} in all locations`;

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

        {!loading && pages > 1 && (
          <nav className="location_pagination" aria-label="Listing pages">
            <button
              type="button"
              disabled={pageParam <= 1}
              onClick={() => goToPage(pageParam - 1)}
            >
              Previous
            </button>
            <span>Page {pageParam} of {pages}</span>
            <button
              type="button"
              disabled={pageParam >= pages}
              onClick={() => goToPage(pageParam + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </main>
    </PageLayout>
  );
}

export default Location;
