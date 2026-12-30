import { BrowserRouter, Navigate, Routes, Route } from 'react-router-dom';
import Home from './pages/Home/Home';
import Location from './pages/Location/Location';
import LocationDetails from './pages/LocationDetails/LocationDetails';
import Login from './pages/Login/Login';
import Register from './pages/Register/Register';
import Reservations from './pages/Reservations/Reservations';
import Dashboard, {
  CreateListing,
  EditListing
} from './pages/Dashboard/Dashboard';
import ViewListings from './pages/Admin/ViewListings';
import ProtectedRoute from './components/ProtectedRoute/ProtectedRoute';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/locations" element={<Location />} />
        <Route path="/location/:id" element={<LocationDetails />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/reservations"
          element={
            <ProtectedRoute>
              <Reservations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute roles={['host', 'admin']}>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/new"
          element={
            <ProtectedRoute roles={['host', 'admin']}>
              <CreateListing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/:id/edit"
          element={
            <ProtectedRoute roles={['host', 'admin']}>
              <EditListing />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/view-listings"
          element={
            <ProtectedRoute roles={['host', 'admin']}>
              <ViewListings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/dashboard"
          element={<Navigate to="/admin/view-listings" replace />}
        />
        <Route
          path="/admin"
          element={<Navigate to="/admin/view-listings" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
