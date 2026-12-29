import {
  AccessTimeOutlined,
  CelebrationOutlined,
  CleaningServicesOutlined,
  EventAvailableOutlined,
  LocalFireDepartmentOutlined,
  LogoutOutlined,
  PaymentsOutlined,
  SensorsOutlined,
  SmokeFreeOutlined
} from '../../components/Icons/Icons';

function PoliciesSection() {
  return (
    <section className="details_section details_policies">
      <article>
        <h2>House Rules</h2>
        <ul>
          <li>
            <AccessTimeOutlined />
            <span>Check-in after 15:00</span>
          </li>
          <li>
            <LogoutOutlined />
            <span>Checkout before 11:00</span>
          </li>
          <li>
            <SmokeFreeOutlined />
            <span>No smoking</span>
          </li>
          <li>
            <CelebrationOutlined />
            <span>No parties or events</span>
          </li>
        </ul>
      </article>

      <article>
        <h2>Health &amp; Safety</h2>
        <ul>
          <li>
            <SensorsOutlined />
            <span>Carbon monoxide alarm</span>
          </li>
          <li>
            <LocalFireDepartmentOutlined />
            <span>Smoke alarm</span>
          </li>
          <li>
            <CleaningServicesOutlined />
            <span>Enhanced cleaning process</span>
          </li>
        </ul>
      </article>

      <article>
        <h2>Cancellation Policy</h2>
        <ul>
          <li>
            <EventAvailableOutlined />
            <span>Free cancellation up to 48 hours before check-in</span>
          </li>
          <li>
            <PaymentsOutlined />
            <span>Full refund if cancelled in time</span>
          </li>
        </ul>
      </article>
    </section>
  );
}

export default PoliciesSection;
