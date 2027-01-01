import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import {
  Language,
  Menu,
  Close,
  AccountCircle,
  Search
} from '../Icons/Icons';
import { useAuth } from '../../context/AuthContextState';
import { LOCATIONS } from '../../data/constants';
import { listingsPathFor } from '../../utils/roles';
import airbnbLogo from '../../assets/airbnblogo2.svg';
import './Header.css';

function Header({ variant = 'dark' }) {
  const navigate = useNavigate();
  const locationPath = useLocation();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const hideSearchAndLinks =
    locationPath.pathname.startsWith('/dashboard') ||
    locationPath.pathname.startsWith('/admin') ||
    locationPath.pathname.startsWith('/reservations');
  const showSearch = !hideSearchAndLinks;

  const [location, setLocation] = useState(searchParams.get('city') || '');
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || '');
  const [checkOut, setCheckOut] = useState(searchParams.get('checkOut') || '');
  const [guests, setGuests] = useState(searchParams.get('guests') || '0');

  const closeMenu = () => setMenuOpen(false);

  const goTo = (path) => {
    closeMenu();
    navigate(path);
  };

  useEffect(() => {
    const onClickAway = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        closeMenu();
      }
    };

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeMenu();
      }
    };

    document.addEventListener('mousedown', onClickAway);
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('mousedown', onClickAway);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  useEffect(() => {
    document.body.classList.toggle('menu_open', menuOpen);

    return () => {
      document.body.classList.remove('menu_open');
    };
  }, [menuOpen]);

  const searchListings = () => {
    const params = new URLSearchParams();

    if (location && location !== 'all') params.set('city', location);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (Number(guests) > 0) params.set('guests', guests);

    navigate(`/locations?${params.toString()}`);
  };

  return (
    <header className={`header header_${variant}${showSearch ? '' : ' header_no_search'}`}>
      {menuOpen && (
        <button
          type="button"
          className="header_menu_overlay"
          aria-label="Close menu"
          onClick={closeMenu}
        />
      )}

      <div className="header_top">
        <div className="header_logo" onClick={() => goTo('/')}>
          <img src={airbnbLogo} alt="Airbnb" />
        </div>

        {!hideSearchAndLinks && (
          <nav className="header_nav">
            <button type="button" onClick={() => goTo('/locations')}>
              Places to stay
            </button>
            <button type="button" onClick={() => goTo('/#experiences')}>
              Experiences
            </button>
            <button type="button" onClick={() => goTo('/#experiences')}>
              Online Experiences
            </button>
          </nav>
        )}

        <div className="header_right">
          {user ? (
            <p className="header_greeting">Hi, {user.name || user.email}</p>
          ) : (
            <button
              className="header_host"
              type="button"
              onClick={() => goTo('/register?role=host')}
            >
              Become a host
            </button>
          )}

          <button className="header_icon" type="button" aria-label="Language">
            <Language />
          </button>

          <div className="header_menu" ref={menuRef}>
            <button
              className="header_profile"
              type="button"
              aria-expanded={menuOpen}
              aria-controls="header-menu"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <Close /> : <Menu />}
              <AccountCircle />
            </button>

            {menuOpen && (
              <div className="header_dropdown" id="header-menu">
                {!hideSearchAndLinks && (
                  <div className="header_dropdown_nav">
                    <button type="button" onClick={() => goTo('/locations')}>
                      Places to stay
                    </button>
                    <button type="button" onClick={() => goTo('/#experiences')}>
                      Experiences
                    </button>
                    <button type="button" onClick={() => goTo('/#experiences')}>
                      Online Experiences
                    </button>
                  </div>
                )}

                <div className="header_dropdown_account">
                  {user ? (
                    <>
                      <p className="header_dropdown_greeting">
                        Hi, {user.name || user.email}
                      </p>
                      <button
                        type="button"
                        onClick={() => goTo('/reservations')}
                      >
                        View reservations
                      </button>
                      {(user.role === 'host' || user.role === 'admin') && (
                        <button
                          type="button"
                          onClick={() => goTo(listingsPathFor(user.role))}
                        >
                          View listings
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          closeMenu();
                          logout();
                          navigate('/');
                        }}
                      >
                        Log out
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        className="header_dropdown_host"
                        type="button"
                        onClick={() => goTo('/register?role=host')}
                      >
                        Become a host
                      </button>
                      <button type="button" onClick={() => goTo('/login')}>
                        Log in
                      </button>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showSearch && (
        <div className="header_search_row">
          <div className="header_search">
            <label className="search_section">
              <span className="search_label">Locations</span>
              <select
                value={location}
                onChange={(event) => setLocation(event.target.value)}
              >
                <option value="">Select a Location</option>
                <option value="all">All Locations</option>
                {LOCATIONS.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            <div className="search_divider" />

            <label className="search_section">
              <span className="search_label">Check in</span>
              <input
                type="date"
                value={checkIn}
                onChange={(event) => setCheckIn(event.target.value)}
              />
            </label>

            <div className="search_divider" />

            <label className="search_section">
              <span className="search_label">Check out</span>
              <input
                type="date"
                value={checkOut}
                onChange={(event) => setCheckOut(event.target.value)}
              />
            </label>

            <div className="search_divider" />

            <label className="search_section search_guests">
              <span className="search_label">Guests</span>
              <input
                type="number"
                min="0"
                value={guests}
                onChange={(event) => setGuests(event.target.value)}
              />
            </label>
          </div>

          <button
            type="button"
            className="search_button"
            onClick={searchListings}
            aria-label="Search"
          >
            <Search />
            <span className="search_button_text">Search</span>
          </button>
        </div>
      )}
    </header>
  );
}

export default Header;
