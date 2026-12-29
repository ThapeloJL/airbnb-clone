import giftCards from '../../assets/images/gift-cards.jpg';
import './GiftCards.css';

function GiftCards() {
  return (
    <section className="gift_cards">
      <div className="gift_cards_container">
        <div className="gift_cards_text">
          <h2>Shop Airbnb gift cards</h2>
          <button type="button">Learn more</button>
        </div>

        <img
          className="gift_cards_image"
          src={giftCards}
          alt="Airbnb gift cards"
        />
      </div>
    </section>
  );
}

export default GiftCards;
