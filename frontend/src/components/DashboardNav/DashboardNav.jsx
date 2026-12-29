import { useNavigate } from 'react-router-dom';

import { listingsPathFor } from '../../utils/roles';

function DashboardNav({ role }) {
  const navigate = useNavigate();
  const listingsPath = listingsPathFor(role);

  return (
    <div className="dashboard_header_actions">
      <button type="button" onClick={() => navigate('/reservations')}>
        View reservations
      </button>
      <button type="button" onClick={() => navigate(listingsPath)}>
        View listings
      </button>
      <button type="button" onClick={() => navigate('/dashboard/new')}>
        Create listing
      </button>
    </div>
  );
}

export default DashboardNav;
