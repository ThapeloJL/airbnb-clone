import Header from '../Header/Header';
import Footer from '../Footer/Footer';

function PageLayout({ children }) {
  return (
    <div className="page">
      <Header variant="light" />
      {children}
      <Footer />
    </div>
  );
}

export default PageLayout;
