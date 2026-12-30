import { useNavigate } from 'react-router-dom';
import PageLayout from '../../components/PageLayout/PageLayout';
import DashboardListingRow from '../../components/DashboardListingRow/DashboardListingRow';
import DashboardNav from '../../components/DashboardNav/DashboardNav';
import useManageListings from '../../hooks/useManageListings';

function ListingBoard({
  title,
  endpoint,
  role,
  showHost = false,
  emptyText
}) {
  const navigate = useNavigate();
  const {
    listings,
    loading,
    loadingMore,
    deletingId,
    page,
    pages,
    loadMore,
    error,
    message,
    deleteListing
  } = useManageListings(endpoint);

  return (
    <PageLayout>
      <main className="page_main">
        <div className="dashboard_header">
          <h1>{title}</h1>
          <DashboardNav role={role} />
        </div>

        {error && <div className="feedback feedback_error">{error}</div>}
        {message && <div className="feedback feedback_success">{message}</div>}
        {loading && <p>Loading listings...</p>}
        {!loading && !listings.length && !error && <p>{emptyText}</p>}

        {listings.map((listing) => (
          <DashboardListingRow
            key={listing._id}
            listing={listing}
            showHost={showHost}
            deleting={deletingId === listing._id}
            onUpdate={(id) => navigate(`/dashboard/${id}/edit`)}
            onDelete={deleteListing}
          />
        ))}

        {page < pages && (
          <button type="button" disabled={loadingMore} onClick={loadMore}>
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        )}
      </main>
    </PageLayout>
  );
}

export default ListingBoard;
