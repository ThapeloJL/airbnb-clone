import experienceImage from '../../assets/images/experience-card.jpg';
import onlineExperienceImage from '../../assets/images/online-experience-card.jpg';
import './Experiences.css';

const experiences = [
  {
    title: 'Things to do on your trip',
    button: 'Experiences',
    image: experienceImage
  },
  {
    title: 'Things to do from home',
    button: 'Online Experiences',
    image: onlineExperienceImage
  }
];

function Experiences() {
  return (
    <section className="experiences" id="experiences">
      <div className="experiences_container">
        <h2 className="experiences_title">
          Discover Airbnb Experiences
        </h2>

        <div className="experiences_grid">
          {experiences.map((experience) => (
            <article
              className="experiences_card"
              key={experience.title}
              style={{ backgroundImage: `url(${experience.image})` }}
            >
              <h3>{experience.title}</h3>
              <button type="button">{experience.button}</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Experiences;
