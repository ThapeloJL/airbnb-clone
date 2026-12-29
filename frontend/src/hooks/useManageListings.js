import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { getApiError } from '../utils/apiError';

function useManageListings(endpoint) {
  const [listings, setListings] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const loadListings = useCallback(async () => {
    setError('');
    try {
      const response = await api.get(endpoint);
      setListings(response.data.accommodations || []);
    } catch (err) {
      setError(getApiError(err, 'Could not load listings.'));
    }
  }, [endpoint]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const response = await api.get(endpoint);
        if (active) {
          setListings(response.data.accommodations || []);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(getApiError(err, 'Could not load listings.'));
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [endpoint]);

  const deleteListing = async (id) => {
    if (!window.confirm('Delete this listing?')) {
      return;
    }

    try {
      await api.delete(`/accommodations/${id}`);
      setMessage('Listing deleted.');
      loadListings();
    } catch (err) {
      setError(getApiError(err, 'Could not delete the listing.'));
    }
  };

  return { listings, error, message, deleteListing };
}

export default useManageListings;
