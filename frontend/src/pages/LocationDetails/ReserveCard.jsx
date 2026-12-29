function ReserveCard({
  listing,
  checkIn,
  checkOut,
  guests,
  nights,
  costs,
  error,
  onCheckIn,
  onCheckOut,
  onGuests,
  onReserve
}) {
  return (
    <aside className="details_calculator">
      <p className="details_price">
        R{listing.price} <span>/ night</span>
      </p>

      <label>
        <span className="details_date_label">Check in</span>
        <input
          type="date"
          value={checkIn}
          onChange={(event) => onCheckIn(event.target.value)}
        />
      </label>

      <label>
        <span className="details_date_label">Check out</span>
        <input
          type="date"
          value={checkOut}
          onChange={(event) => onCheckOut(event.target.value)}
        />
      </label>

      <label>
        <span className="details_date_label">Guests</span>
        <input
          type="number"
          min="0"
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
          <span>R{costs.subtotal}</span>
        </li>
        <li>
          <span>Discount</span>
          <span>-R{costs.discount.toFixed(0)}</span>
        </li>
        <li>
          <span>Cleaning fee</span>
          <span>R{costs.cleaningFee}</span>
        </li>
        <li>
          <span>Service fee</span>
          <span>R{costs.serviceFee}</span>
        </li>
        <li className="details_total">
          <span>Total</span>
          <span>R{costs.total.toFixed(0)}</span>
        </li>
      </ul>

      <button type="button" onClick={onReserve}>
        Reserve
      </button>
      <p className="details_charge_note">You won't be charged yet</p>
    </aside>
  );
}

export default ReserveCard;
