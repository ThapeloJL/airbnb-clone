import { REVIEW_CATEGORIES } from '../../data/listingDetails';

function DetailsReviews({ listing }) {
  return (
    <section className="details_section details_reviews">
      <h2>Reviews</h2>
      <p>
        {listing.rating || 0} ★ · {listing.reviews || 0} reviews
      </p>

      <ul className="details_review_bars">
        {REVIEW_CATEGORIES.map(({ key, label }) => {
          const score = Number(listing.specificRatings?.[key]) || 0;
          const percent = Math.min(Math.max((score / 5) * 100, 0), 100);

          return (
            <li key={key}>
              <span>{label}</span>
              <div
                className="details_review_bar"
                aria-label={`${label} ${score} out of 5`}
              >
                <span style={{ width: `${percent}%` }} />
              </div>
              <strong>{score.toFixed(1)}</strong>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default DetailsReviews;
