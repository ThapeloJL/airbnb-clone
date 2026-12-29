import { useState } from 'react';
import './Getaways.css';

const TABS = [
  'Destinations for arts and culture',
  'Destinations for outdoor adventure',
  'Mountain cabins',
  'Beach destinations',
  'Popular destinations',
  'Unique stays'
];

const PLACES = [
  { name: 'Phoenix', detail: 'Arizona' },
  { name: 'Hot Springs', detail: 'Arkansas' },
  { name: 'Los Angeles', detail: 'California' },
  { name: 'San Diego', detail: 'California' },
  { name: 'San Francisco', detail: 'California' },
  { name: 'Barcelona', detail: 'Spain' },
  { name: 'Prague', detail: 'Czechia' },
  { name: 'Washington', detail: 'District of Columbia' },
  { name: 'Keswick', detail: 'England' },
  { name: 'London', detail: 'England' },
  { name: 'Scarborough', detail: 'England' },
  { name: 'Sherwood Forest', detail: 'England' }
];

function Getaways() {
  const [activeTab, setActiveTab] = useState(0);

  return (
    <section className="getaways">
      <div className="getaways_container">
        <h2 className="getaways_title">
          Inspiration for future getaways
        </h2>

        <div className="getaways_tabs" role="tablist">
          {TABS.map((tab, index) => (
            <button
              type="button"
              role="tab"
              key={tab}
              aria-selected={index === activeTab}
              className={
                index === activeTab
                  ? 'getaways_tab getaways_tab_active'
                  : 'getaways_tab'
              }
              onClick={() => setActiveTab(index)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="getaways_grid">
          {PLACES.map((destination) => (
            <article key={destination.name}>
              <h3>{destination.name}</h3>
              <p>{destination.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default Getaways;
