import ListingBoard from '../Dashboard/ListingBoard';
import '../Dashboard/Dashboard.css';

function ViewListings() {
  return (
    <ListingBoard
      title="View listings"
      endpoint="/accommodations?limit=50"
      role="admin"
      showHost
      emptyText="There are no listings yet."
    />
  );
}

export default ViewListings;
