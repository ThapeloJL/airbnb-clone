import { resolveListingImage } from '../../data/listingImages';

function ListingFormImages({
  images,
  errors,
  uploading,
  onUploadFiles,
  onRemove
}) {
  return (
    <label>
      Upload photos
      {images.length > 0 && (
        <div className="listing_form_uploaded">
          {images.map((image, index) => (
            <div key={`${image}-${index}`} className="listing_form_uploaded_item">
              <img src={resolveListingImage(image)} alt={`Uploaded photo ${index + 1}`} />
              <button
                type="button"
                className="listing_form_remove"
                onClick={() => onRemove(index)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
      <input
        type="file"
        accept="image/*"
        multiple
        disabled={uploading}
        onChange={(event) => {
          onUploadFiles(Array.from(event.target.files || []));
          event.target.value = '';
        }}
      />
      <p className="listing_form_upload_hint">
        {uploading
          ? 'Uploading...'
          : 'Choose photos from your computer. JPG, PNG, or WebP, up to 5MB each.'}
      </p>
      {errors.images && <span>{errors.images}</span>}
    </label>
  );
}

export default ListingFormImages;
