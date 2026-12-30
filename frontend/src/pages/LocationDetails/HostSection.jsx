import { countLabel } from '../../utils/format';

function HostSection({ hostName, hostPhoto, reviews }) {
  return (
    <section className="details_section details_host">
      <div className="details_host_header">
        <img
          className="details_host_photo"
          src={hostPhoto}
          alt={hostName}
        />

        <div>
          <h2>Hosted by {hostName}</h2>
          <p>{countLabel(reviews, 'review', 'reviews')}</p>
        </div>
      </div>
    </section>
  );
}

export default HostSection;
