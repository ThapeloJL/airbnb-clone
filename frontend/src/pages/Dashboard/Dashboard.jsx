import { Navigate, useParams } from 'react-router-dom';
import PageLayout from '../../components/PageLayout/PageLayout';
import { useAuth } from '../../context/AuthContextState';
import ListingBoard from './ListingBoard';
import ListingForm from './ListingForm';
import './Dashboard.css';

function Dashboard() {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <Navigate to="/admin/view-listings" replace />;
  }

  return (
    <ListingBoard
      title="Your Dashboard"
      endpoint="/accommodations/host"
      role="host"
      emptyText="You have not created any listings yet."
    />
  );
}

export function CreateListing() {
  return (
    <PageLayout>
      <main className="page_main">
        <ListingForm />
      </main>
    </PageLayout>
  );
}

export function EditListing() {
  const { id } = useParams();

  return (
    <PageLayout>
      <main className="page_main">
        <ListingForm listingId={id} />
      </main>
    </PageLayout>
  );
}

export default Dashboard;
