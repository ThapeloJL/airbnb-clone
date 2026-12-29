import { useNavigate } from 'react-router-dom';
import bannerImage from '../../assets/images/banner.jpg';
import './Banner.css';

function Banner() {
  const navigate = useNavigate();

  return (
    <section className="banner">
      <div
        className="banner_content"
        style={{ backgroundImage: `url(${bannerImage})` }}
      >
        <h1>Not sure where to go? Perfect.</h1>

        <button
          className="banner_button"
          type="button"
          onClick={() => navigate('/locations')}
        >
          I'm flexible
        </button>
      </div>
    </section>
  );
}

export default Banner;
