import { useNavigate, useSearchParams } from 'react-router-dom';
import { resolveListingImage } from '../../data/listingImages';
import { countLabel } from '../../utils/format';
import './ListingCard.css';

function ListingCard({ listing }) {
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const image = resolveListingImage(
    listing.images?.[0],
    listing.location
  );

  const guests = countLabel(
    listing.guests,
    'guest',
    'guests'
  );

  const beds = countLabel(
    listing.bedrooms,
    'bed',
    'beds'
  );

  const baths = countLabel(
    listing.bathrooms,
    'bath',
    'baths'
  );

  const openListing = () => {
    const params = new URLSearchParams();

    const checkIn = searchParams.get('checkIn');
    const checkOut = searchParams.get('checkOut');
    const guestsParam = searchParams.get('guests');

    if (checkIn) {
      params.set('checkIn', checkIn);
    }

    if (checkOut) {
      params.set('checkOut', checkOut);
    }

    if (guestsParam) {
      params.set('guests', guestsParam);
    }

    const queryString = params.toString();

    navigate(
      `/location/${listing._id}${
        queryString ? `?${queryString}` : ''
      }`
    );
  };

  return (
    <article
      className="listing_card"
      onClick={openListing}
    >
      {image ? (
        <img
          className="listing_card_image"
          src={image}
          alt={listing.title}
        />
      ) : null}

      <div className="listing_card_info">
        <p className="listing_card_type">
          {listing.type}
        </p>

        <h3>{listing.title}</h3>

        <p className="listing_card_details">
          {guests} · {listing.type} · {beds} · {baths}
        </p>

        <p className="listing_card_amenities">
          {listing.amenities?.join(' · ') ||
            'No amenities listed'}
        </p>

        <p className="listing_card_rating">
          {listing.rating || 0} ★ ·{' '}
          {listing.reviews || 0} reviews
        </p>
      </div>

      <div className="listing_card_price">
        <strong>R{listing.price}</strong>
        <span>/ night</span>
      </div>
    </article>
  );
}

export default ListingCard;