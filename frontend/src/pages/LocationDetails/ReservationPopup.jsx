import { format } from 'date-fns';
import { CheckCircleOutlined } from '../../components/Icons/Icons';
import { parseDate } from '../../utils/format';

function ReservationPopup({
  listing,
  checkIn,
  checkOut,
  guests,
  total,
  onClose,
  onViewReservations
}) {
  return (
    <div className="details_popup_overlay" onClick={onClose}>
      <div
        className="details_popup"
        role="dialog"
        aria-modal="true"
        aria-labelledby="reservation-confirmed-title"
        onClick={(event) => event.stopPropagation()}
      >
        <CheckCircleOutlined />

        <h2 id="reservation-confirmed-title">Reservation confirmed</h2>

        <p>
          Your stay at {listing.title} is reserved.
        </p>

        <p>
          {format(parseDate(checkIn), 'd MMM yyyy')} –{' '}
          {format(parseDate(checkOut), 'd MMM yyyy')} · {guests}{' '}
          {guests === 1 ? 'guest' : 'guests'}
        </p>

        <p className="details_popup_total">Total R{total.toFixed(0)}</p>

        <div className="details_popup_actions">
          <button
            className="details_popup_primary"
            type="button"
            onClick={onViewReservations}
          >
            View reservations
          </button>
          <button
            className="details_popup_secondary"
            type="button"
            onClick={onClose}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReservationPopup;
