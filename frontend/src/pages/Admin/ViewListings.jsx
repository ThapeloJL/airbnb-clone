import ListingBoard from '../Dashboard/ListingBoard';
import { useAuth } from '../../context/AuthContextState';
import '../Dashboard/Dashboard.css';

function ViewListings() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <ListingBoard
      title="View listings"
      endpoint={isAdmin ? '/accommodations' : '/accommodations/host'}
      role={isAdmin ? 'admin' : 'host'}
      showHost={isAdmin}
      emptyText="There are no listings yet."
    />
  );
}

export default ViewListings;
