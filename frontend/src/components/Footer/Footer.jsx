import {
  Language,
  Facebook,
  Twitter,
  Instagram
} from '../Icons/Icons';
import './Footer.css';

const footerLinks = [
  {
    title: 'Support',
    links: [
      'Help Center',
      'Safety information',
      'Cancellation options',
      'Our COVID-19 Response',
      'Supporting people with disabilities',
      'Report a neighborhood concern'
    ]
  },
  {
    title: 'Community',
    links: [
      'Airbnb.org: disaster relief housing',
      'Support: Afghan refugees',
      'Celebrating diversity & belonging',
      'Combating discrimination'
    ]
  },
  {
    title: 'Hosting',
    links: [
      'Try hosting',
      'AirCover: protection for Hosts',
      'Explore hosting resources',
      'Visit our community forum',
      'How to host responsibly'
    ]
  },
  {
    title: 'About',
    links: [
      'Newsroom',
      'Learn about new features',
      'Letter from our founders',
      'Careers',
      'Investors',
      'Airbnb Luxe'
    ]
  }
];

function Footer() {
  return (
    <footer className="footer">
      <div className="footer_container">
        <div className="footer_columns">
          {footerLinks.map((column) => (
            <div className="footer_column" key={column.title}>
              <h4>{column.title}</h4>

              {column.links.map((link) => (
                <button type="button" key={link}>
                  {link}
                </button>
              ))}
            </div>
          ))}
        </div>

        <div className="footer_bottom">
          <div className="footer_legal">
            <p>© 2026 Airbnb, Thapelo Legote.</p>
            <span>·</span>
            <button type="button">Privacy</button>
            <span>·</span>
            <button type="button">Terms</button>
            <span>·</span>
            <button type="button">Sitemap</button>
          </div>

          <div className="footer_right">
            <label className="footer_select_wrap">
              <Language fontSize="small" />
              <select defaultValue="en-GB" aria-label="Language">
                <option value="en-GB">English (UK)</option>
                <option value="en-US">English (US)</option>
                <option value="fr">Français</option>
                <option value="es">Español</option>
                <option value="zu">isiZulu</option>
              </select>
            </label>

            <label className="footer_select_wrap">
              <select defaultValue="ZAR" aria-label="Currency">
                <option value="ZAR">ZAR</option>
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="GBP">GBP</option>
              </select>
            </label>

            <div className="footer_social">
              <button type="button" aria-label="Facebook">
                <Facebook fontSize="small" />
              </button>
              <button type="button" aria-label="Twitter">
                <Twitter fontSize="small" />
              </button>
              <button type="button" aria-label="Instagram">
                <Instagram fontSize="small" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
