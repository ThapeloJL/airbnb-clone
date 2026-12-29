import Header from '../../components/Header/Header';
import Banner from '../../components/Banner/Banner';
import Inspiration from '../../components/Inspiration/Inspiration';
import Experiences from '../../components/Experiences/Experiences';
import GiftCards from '../../components/GiftCards/GiftCards';
import Hosting from '../../components/Hosting/Hosting';
import Getaways from '../../components/Getaways/Getaways';
import Footer from '../../components/Footer/Footer';
import './Home.css';

function Home() {
  return (
    <main className="home">
      <section className="home_top">
        <Header />
        <Banner />
      </section>

      <section className="home_content">
        <Inspiration />
        <Experiences />
        <GiftCards />
        <Hosting />
        <Getaways />
      </section>

      <Footer />
    </main>
  );
}

export default Home;
