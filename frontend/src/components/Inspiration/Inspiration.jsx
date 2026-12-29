import greece from '../../assets/images/greece-card.jpg';
import egypt from '../../assets/images/egypt-card.jpg';
import dubai from '../../assets/images/dubai-card.jpg';
import zanzibar from '../../assets/images/zanzibar-card.jpg';
import brazil from '../../assets/images/brazil-card.jpg';
import './Inspiration.css';

const destinations = [
  {
    city: 'Greece',
    country: 'Europe',
    image: greece
  },
  {
    city: 'Egypt',
    country: 'Africa',
    image: egypt
  },
  {
    city: 'Dubai',
    country: 'United Arab Emirates',
    image: dubai
  },
  {
    city: 'Zanzibar',
    country: 'Tanzania',
    image: zanzibar
  },
  {
    city: 'Brazil',
    country: 'South America',
    image: brazil
  }
];

function Inspiration() {
  return (
    <section className="inspiration">
      <div className="inspiration_container">
        <h2 className="inspiration_title">
          Inspiration for your next trip
        </h2>

        <div className="inspiration_grid">
          {destinations.map((destination) => (
            <article className="inspiration_card" key={destination.city}>
              <img
                className="inspiration_image"
                src={destination.image}
                alt={destination.city}
              />

              <div className="inspiration_info">
                <h3>{destination.city}</h3>
                <p>{destination.country}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Inspiration;
