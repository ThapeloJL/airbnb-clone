function DetailsGallery({ images, title }) {
  if (!images.length) {
    return null;
  }

  return (
    <section className="details_gallery">
      <img
        className="details_gallery_main"
        src={images[0]}
        alt={title}
      />

      <div className="details_gallery_grid">
        {images.slice(1, 5).map((image, index) => (
          <img
            key={`${image}-${index}`}
            src={image}
            alt=""
          />
        ))}
      </div>
    </section>
  );
}

export default DetailsGallery;
