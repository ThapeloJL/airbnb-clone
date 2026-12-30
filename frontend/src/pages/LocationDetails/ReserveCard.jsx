import { format } from 'date-fns';
import { formatMoney } from '../../utils/format';

function ReserveCard({
  listing,
  checkIn,
  checkOut,
  guests,
  nights,
  costs,
  error,
  submitting,
  onCheckIn,
  onCheckOut,
  onGuests,
  onReserve
}) {
  const today = format(new Date(), 'yyyy-MM-dd');
  const minCheckOut = checkIn || today;

  return (
    <aside className="details_calculator">
      <p className="details_price">
        R{listing.price} <span>/ night</span>
      </p>

      <label>
        <span className="details_date_label">Check in</span>
        <input
          type="date"
          min={today}
          value={checkIn}
          onChange={(event) => onCheckIn(event.target.value)}
        />
      </label>

      <label>
        <span className="details_date_label">Check out</span>
        <input
          type="date"
          min={minCheckOut}
          value={checkOut}
          onChange={(event) => onCheckOut(event.target.value)}
        />
      </label>

      <label>
        <span className="details_date_label">Guests</span>
        <input
          type="number"
          min="1"
          max={listing.guests}
          value={guests}
          onChange={(event) => onGuests(Number(event.target.value))}
        />
      </label>

      {error && (
        <div className="feedback feedback_error">{error}</div>
      )}

      <ul className="details_breakdown">
        <li>
          <span>
            R{listing.price} x {nights} nights
          </span>
          <span>R{formatMoney(costs.subtotal)}</span>
        </li>
        <li>
          <span>Discount</span>
          <span>-R{formatMoney(costs.discount)}</span>
        </li>
        <li>
          <span>Cleaning fee</span>
          <span>R{formatMoney(costs.cleaningFee)}</span>
        </li>
        <li>
          <span>Service fee</span>
          <span>R{formatMoney(costs.serviceFee)}</span>
        </li>
        <li className="details_total">
          <span>Total</span>
          <span>R{formatMoney(costs.total)}</span>
        </li>
      </ul>

      <button type="button" disabled={submitting} onClick={onReserve}>
        {submitting ? 'Reserving...' : 'Reserve'}
      </button>
      <p className="details_charge_note">You won't be charged yet</p>
    </aside>
  );
}

export default ReserveCard;
