import { format } from 'date-fns';
import { Calendar } from 'react-date-range';
import { parseDate, toDateValue } from '../../utils/format';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';

function StayCalendars({
  location,
  nights,
  checkIn,
  checkOut,
  onCheckIn,
  onCheckOut,
  disabledCheckIn = [],
  disabledCheckOut = []
}) {
  return (
    <section className="details_section details_stay">
      <h2>
        {nights || 7} nights in {location}
      </h2>
      <div className="details_calendars">
        <div className="details_calendar">
          <span className="details_date_label">Check in</span>
          <p>{checkIn ? format(parseDate(checkIn), 'd MMM yyyy') : 'Add date'}</p>
          <Calendar
            date={parseDate(checkIn) || new Date()}
            onChange={(date) => {
              onCheckIn(toDateValue(date));
              if (checkOut && parseDate(checkOut) <= date) onCheckOut('');
            }}
            minDate={new Date()}
            disabledDates={disabledCheckIn}
            color="#ff385c"
            rangeColors={['#ff385c']}
            showDateDisplay={false}
          />
        </div>
        <div className="details_calendar">
          <span className="details_date_label">Check out</span>
          <p>{checkOut ? format(parseDate(checkOut), 'd MMM yyyy') : 'Add date'}</p>
          <Calendar
            date={parseDate(checkOut) || parseDate(checkIn) || new Date()}
            onChange={(date) => onCheckOut(toDateValue(date))}
            minDate={parseDate(checkIn) || new Date()}
            disabledDates={disabledCheckOut}
            color="#ff385c"
            rangeColors={['#ff385c']}
            showDateDisplay={false}
          />
        </div>
      </div>
    </section>
  );
}

export default StayCalendars;
