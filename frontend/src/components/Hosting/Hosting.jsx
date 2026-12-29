import questionsImage from '../../assets/images/questions-card.jpg';
import './Hosting.css';

function Hosting() {
  return (
    <section className="hosting">
      <div
        className="hosting_card"
        style={{ backgroundImage: `url(${questionsImage})` }}
      >
        <h2>Questions about hosting?</h2>
        <button type="button">Ask a Superhost</button>
      </div>
    </section>
  );
}

export default Hosting;
