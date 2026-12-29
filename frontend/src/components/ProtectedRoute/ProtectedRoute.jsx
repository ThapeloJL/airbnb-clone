import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContextState';

function ProtectedRoute({ children, roles }) {
  const { user, ready } = useAuth();

  if (!ready) {
    return <p className="page_main">Loading...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
