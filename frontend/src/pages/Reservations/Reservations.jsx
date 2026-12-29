import { useEffect, useState } from 'react';
import PageLayout from '../../components/PageLayout/PageLayout';
import DashboardNav from '../../components/DashboardNav/DashboardNav';
import { useAuth } from '../../context/AuthContextState';
import api from '../../services/api';
import { getApiError } from '../../utils/apiError';
import { reservationsEndpoint } from '../../utils/roles';
import '../Dashboard/Dashboard.css';
import './Reservations.css';

function formatDay(value) {
  return value ? new Date(value).toLocaleDateString() : '';
}

function CancelDialog({ reservation, deleting, onKeep, onConfirm }) {
  return (
    <div
      className="reservations_popup_overlay"
      onClick={() => {
        if (!deleting) onKeep();
      }}
    >
      <div
        className="reservations_popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cancel-reservation-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="cancel-reservation-title">Cancel reservation?</h2>
        <p>
          This will cancel your reservation at{' '}
          {reservation.accommodation?.title || 'this listing'}.
        </p>
        <p>
          {formatDay(reservation.checkIn)} – {formatDay(reservation.checkOut)}
        </p>
        <div className="reservations_popup_actions">
          <button
            className="reservations_popup_delete"
            type="button"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? 'Cancelling...' : 'Cancel reservation'}
          </button>
          <button
            className="reservations_popup_cancel"
            type="button"
            disabled={deleting}
            onClick={onKeep}
          >
            Keep reservation
          </button>
        </div>
      </div>
    </div>
  );
}

function Reservations() {
  const { user } = useAuth();
  const isStaff = user?.role === 'host' || user?.role === 'admin';
  const isGuest = user?.role === 'user';

  const [reservations, setReservations] = useState([]);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!user) return;

    const loadReservations = async () => {
      try {
        const response = await api.get(reservationsEndpoint(user.role));
        setReservations(response.data.reservations || []);
      } catch (err) {
        setError(getApiError(err, 'Could not load reservations.'));
      }
    };

    loadReservations();
  }, [user]);

  useEffect(() => {
    if (!pendingDelete) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !deleting) {
        setPendingDelete(null);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pendingDelete, deleting]);

  const deleteReservation = async () => {
    if (!pendingDelete) return;

    setDeleting(true);
    setError('');
    setMessage('');

    try {
      await api.delete(`/reservations/${pendingDelete._id}`);
      setReservations((current) =>
        current.filter((item) => item._id !== pendingDelete._id)
      );
      setMessage('Reservation cancelled.');
      setPendingDelete(null);
    } catch (err) {
      setError(getApiError(err, 'Could not cancel the reservation.'));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <PageLayout>
      <main className="page_main">
        <div className="dashboard_header">
          <h1>
            {isStaff ? 'Reservations for your listings' : 'Your reservations'}
          </h1>
          {isStaff && <DashboardNav role={user.role} />}
        </div>

        {error && <div className="feedback feedback_error">{error}</div>}
        {message && <div className="feedback feedback_success">{message}</div>}

        {!reservations.length && !error && (
          <p>
            {isStaff
              ? 'There are no reservations yet.'
              : 'You have no reservations yet.'}
          </p>
        )}

        {reservations.length > 0 && (
          <div className="reservations_table_wrap">
            <table className="reservations_table">
              <thead>
                <tr>
                  <th>Listing</th>
                  <th>Location</th>
                  {isStaff && <th>Guest</th>}
                  <th>Check in</th>
                  <th>Check out</th>
                  <th>Guests</th>
                  <th>Total</th>
                  {isGuest && <th></th>}
                </tr>
              </thead>
              <tbody>
                {reservations.map((reservation) => (
                  <tr key={reservation._id}>
                    <td>{reservation.accommodation?.title}</td>
                    <td>{reservation.accommodation?.location}</td>
                    {isStaff && (
                      <td>
                        {reservation.user?.name ||
                          reservation.user?.email ||
                          'Guest'}
                      </td>
                    )}
                    <td>{formatDay(reservation.checkIn)}</td>
                    <td>{formatDay(reservation.checkOut)}</td>
                    <td>{reservation.guests}</td>
                    <td>R{reservation.totalPrice}</td>
                    {isGuest && (
                      <td>
                        <button
                          className="reservations_delete"
                          type="button"
                          onClick={() => setPendingDelete(reservation)}
                        >
                          Cancel reservation
                        </button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pendingDelete && (
          <CancelDialog
            reservation={pendingDelete}
            deleting={deleting}
            onKeep={() => setPendingDelete(null)}
            onConfirm={deleteReservation}
          />
        )}
      </main>
    </PageLayout>
  );
}

export default Reservations;
