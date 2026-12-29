import {
  StarBorderOutlined,
  VerifiedUserOutlined,
  WorkspacePremiumOutlined
} from '../../components/Icons/Icons';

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
          <p>Joined July 2023</p>
        </div>
      </div>

      <ul className="details_host_facts">
        <li>
          <StarBorderOutlined />
          <span>{countLabel(reviews, 'review', 'reviews')}</span>
        </li>
        <li>
          <VerifiedUserOutlined />
          <span>Identity verified</span>
        </li>
        <li>
          <WorkspacePremiumOutlined />
          <span>Superhost</span>
        </li>
      </ul>
    </section>
  );
}

export default HostSection;
