import { resolveListingImage } from '../../data/listingImages';

function DashboardListingRow({
  listing,
  showHost = false,
  deleting = false,
  onUpdate,
  onDelete
}) {
  const image = resolveListingImage(
    listing.images?.[0],
    listing.location
  );

  return (
    <article className="dashboard_row">
      {image ? (
        <img src={image} alt={listing.title} />
      ) : null}

      <div>
        <h2>{listing.title}</h2>
        <p>{listing.location}</p>
        <p>R{listing.price} / night</p>
        {showHost && listing.host?.name && (
          <p>Hosted by {listing.host.name}</p>
        )}
      </div>

      <div className="dashboard_actions">
        <button type="button" disabled={deleting} onClick={() => onUpdate(listing._id)}>
          Update
        </button>
        <button type="button" disabled={deleting} onClick={() => onDelete(listing._id)}>
          {deleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  );
}

export default DashboardListingRow;
