import { AMENITY_ICONS, DEFAULT_AMENITY_ICON } from '../../data/listingDetails';
import { amenityLabel } from '../../utils/format';

function DetailsAmenities({ amenities }) {
  return (
    <section className="details_section">
      <h2>What this place offers</h2>
      <ul className="details_amenities">
        {(amenities || []).map((item) => {
          const AmenityIcon = AMENITY_ICONS[item.toLowerCase()] || DEFAULT_AMENITY_ICON;

          return (
            <li key={item}>
              <AmenityIcon />
              <span>{amenityLabel(item)}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default DetailsAmenities;
