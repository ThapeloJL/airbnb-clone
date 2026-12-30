import { useCallback, useEffect, useState } from 'react';
import api from '../services/api';
import { getApiError } from '../utils/apiError';

const initialState = {
  endpoint: '',
  listings: [],
  page: 1,
  pages: 1,
  loading: true,
  loadingMore: false,
  deletingId: null,
  error: '',
  message: ''
};

function useManageListings(endpoint) {
  const [state, setState] = useState(initialState);

  // When the endpoint changes, derive loading immediately without an effect render.
  const loading = state.endpoint !== endpoint || state.loading;
  const loadingMore = state.endpoint === endpoint && state.loadingMore;
  const deletingId = state.endpoint === endpoint ? state.deletingId : null;
  const page = state.endpoint === endpoint ? state.page : 1;
  const pages = state.endpoint === endpoint ? state.pages : 1;
  const error = state.endpoint === endpoint ? state.error : '';
  const message = state.endpoint === endpoint ? state.message : '';

  const loadPage = useCallback(async (targetPage, append = false) => {
    setState((current) => ({
      ...current,
      loading: !append,
      loadingMore: append,
      error: ''
    }));

    try {
      const response = await api.get(endpoint, { params: { page: targetPage } });
      setState((current) => ({
        ...current,
        endpoint,
        listings: append
          ? [...current.listings, ...(response.data.accommodations || [])]
          : response.data.accommodations || [],
        page: response.data.page || targetPage,
        pages: response.data.pages || 1
      }));
    } catch (err) {
      setState((current) => ({
        ...current,
        endpoint,
        error: getApiError(err, 'Could not load listings.')
      }));
    } finally {
      setState((current) => ({ ...current, loading: false, loadingMore: false }));
    }
  }, [endpoint]);

  useEffect(() => {
    let active = true;

    api.get(endpoint, { params: { page: 1 } })
      .then((response) => {
        if (!active) return;
        setState({
          ...initialState,
          endpoint,
          listings: response.data.accommodations || [],
          page: response.data.page || 1,
          pages: response.data.pages || 1,
          loading: false
        });
      })
      .catch((err) => {
        if (!active) return;
        setState({
          ...initialState,
          endpoint,
          error: getApiError(err, 'Could not load listings.'),
          loading: false
        });
      });

    return () => {
      active = false;
    };
  }, [endpoint]);

  const loadMore = () => {
    if (!loadingMore && page < pages) loadPage(page + 1, true);
  };

  const deleteListing = async (id) => {
    if (deletingId || !window.confirm('Delete this listing?')) {
      return;
    }

    setState((current) => ({ ...current, deletingId: id, error: '', message: '' }));

    try {
      await api.delete(`/accommodations/${id}`);
      setState((current) => ({
        ...current,
        message: 'Listing deleted.',
        error: ''
      }));
      await loadPage(1, false);
    } catch (err) {
      setState((current) => ({
        ...current,
        error: getApiError(err, 'Could not delete the listing.')
      }));
    } finally {
      setState((current) => ({ ...current, deletingId: null }));
    }
  };

  return {
    listings: state.endpoint === endpoint ? state.listings : [],
    loading,
    loadingMore,
    deletingId,
    page,
    pages,
    loadMore,
    error,
    message,
    deleteListing
  };
}

export default useManageListings;
