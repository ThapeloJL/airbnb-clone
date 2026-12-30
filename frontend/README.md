# Airbnb Clone — Customer Frontend

A responsive, interactive **React.js** web application replicating the core customer booking experience of Airbnb. Users can explore curated destinations, filter properties by location, inspect detailed property pages, dynamically calculate stay costs, and create reservations stored in **MongoDB**.

---

## Views & Rubric Alignment

### 1. Top Header (Global)
* Features the Airbnb logo, interactive **Location Filter**, and **Profile Section** providing access to the **Login Page** or a tabular view of user reservations.

### 2. Home Page (`/`)
* **Hero Banner:** Full-width featured banner.
* **Inspiration for Your Next Trip:** Interactive destination cards.
* **Discover Airbnb Experiences:** Two-card showcase (*Things to do on your trip* and *Things to do at home*) with background imagery and action buttons.
* **Shop Airbnb Section:** Two-column layout featuring gift card promotion copy/CTA and gift card imagery.
* **Inspiration for Future Getaways:** Tabbed navigation displaying getaway destinations in a structured list format.
* **Footer:** 4-column link directory paired with a bottom copyright bar (copyright notice, social links, language selector, and currency selector).

### 3. Location Page (`/locations`)
* **Dynamic Heading:** Displays the total number of available accommodations for the selected location.
* **Location Cards:** Horizontal layout featuring property imagery on the left and accommodation type, title, key amenities, average star rating, review count, and nightly price on the right.

### 4. Location Details Page (`/locations/:id`)
* **Header & 5-Photo Gallery:** Displays property title, star rating, location, and a 5-image grid (1 large main image on the left, 4 smaller images stacked 2×2 on the right).
* **Two-Column Details Layout:**
  * **Left Column:** Accommodation details, *Where you'll sleep*, *What this place offers*, *7 nights in [Location]*, categorized ratings & reviews, host details, and *House Rules, Health & Safety, and Cancellation Policy*.
  * **Right Column (Dynamic Cost Calculator):** Live calculation of `price × nights`, weekly discount, cleaning fee, and service fee based on date pickers and guest count, connected to a **Reserve** button that posts bookings to MongoDB (the backend recalculates the authoritative total).

---

## Tech Stack

* **Frontend:** React.js (Vite), React Router DOM, Axios, CSS3
* **Backend API:** Node.js, Express.js, MongoDB, Mongoose, JWT


## Project Structure
# Project Structure

```
frontend/
├── dist
│   ├── assets
│   │   ├── banner-BIfIUMz7.jpg
│   │   ├── brazil-card-BF1JoFq3.jpg
│   │   ├── cape-town-D9hxYgnS.jpg
│   │   ├── cape-town2-DnbeaWQY.jpg
│   │   ├── dbn-room1-BMmWnUYc.jpg
│   │   ├── dubai-card-DUsEJ6dw.jpg
│   │   ├── egypt-card-CUBZ7qEm.jpg
│   │   ├── experience-card-Cpai-vEc.jpg
│   │   ├── gift-cards-DH_uAyw7.jpg
│   │   ├── greece-card-_Ift4yer.jpg
│   │   ├── hoedspruit-room1-BA614snS.jpg
│   │   ├── index-BjyyrV2n.css
│   │   ├── index-BuDIN4TW.js
│   │   ├── jhb-room1-CU8ob5Kk.jpg
│   │   ├── jhb-room2--RIY4U8O.jpg
│   │   ├── knysna-room1-Cgy3biY8.jpg
│   │   ├── online-experience-card-Ba8_ZsEx.jpg
│   │   ├── profile-DsinURWn.jpg
│   │   ├── profile2-CnO4PFcm.jpg
│   │   ├── profile3-bUWqBokY.jpg
│   │   ├── pta-room1-CO_UJVE1.jpg
│   │   ├── questions-card-Byj1Ue3P.jpg
│   │   ├── sandton-room-C63K3Xcn.jpg
│   │   ├── stellenbosch-room1-BRXmA2hp.jpg
│   │   ├── stellenbosch-room2-MVqZEHsd.jpg
│   │   ├── stellenbosch-room3-yB6YkxmT.jpg
│   │   └── zanzibar-card-DrAydoTu.jpg
│   ├── images
│   │   └── logo.svg
│   ├── favicon.svg
│   ├── icons.svg
│   └── index.html
├── public
│   ├── images
│   │   └── logo.svg
│   ├── favicon.svg
│   └── icons.svg
├── src
│   ├── assets
│   │   └── images
│   │       ├── banner.jpg
│   │       ├── brazil-card.jpg
│   │       ├── cape-town.jpg
│   │       ├── cape-town2.jpg
│   │       ├── dbn-room1.jpg
│   │       ├── dubai-card.jpg
│   │       ├── egypt-card.jpg
│   │       ├── experience-card.jpg
│   │       ├── gift-cards.jpg
│   │       ├── greece-card.jpg
│   │       ├── hoedspruit-room1.jpg
│   │       ├── jhb-room1.jpg
│   │       ├── jhb-room2.jpg
│   │       ├── knysna-room1.jpg
│   │       ├── online-experience-card.jpg
│   │       ├── profile.jpg
│   │       ├── profile2.jpg
│   │       ├── profile3.jpg
│   │       ├── pta-room1.jpg
│   │       ├── questions-card.jpg
│   │       ├── sandton-room.jpg
│   │       ├── stellenbosch-room1.jpg
│   │       ├── stellenbosch-room2.jpg
│   │       ├── stellenbosch-room3.jpg
│   │       └── zanzibar-card.jpg
│   ├── components
│   │   ├── Banner
│   │   │   ├── Banner.css
│   │   │   └── Banner.jsx
│   │   ├── DashboardListingRow
│   │   │   └── DashboardListingRow.jsx
│   │   ├── DashboardNav
│   │   │   └── DashboardNav.jsx
│   │   ├── Experiences
│   │   │   ├── Experiences.css
│   │   │   └── Experiences.jsx
│   │   ├── Footer
│   │   │   ├── Footer.css
│   │   │   └── Footer.jsx
│   │   ├── Getaways
│   │   │   ├── Getaways.css
│   │   │   └── Getaways.jsx
│   │   ├── GiftCards
│   │   │   ├── GiftCards.css
│   │   │   └── GiftCards.jsx
│   │   ├── Header
│   │   │   ├── Header.css
│   │   │   └── Header.jsx
│   │   ├── Hosting
│   │   │   ├── Hosting.css
│   │   │   └── Hosting.jsx
│   │   ├── Icons
│   │   │   └── Icons.jsx
│   │   ├── Inspiration
│   │   │   ├── Inspiration.css
│   │   │   └── Inspiration.jsx
│   │   ├── ListingCard
│   │   │   ├── ListingCard.css
│   │   │   └── ListingCard.jsx
│   │   ├── PageLayout
│   │   │   └── PageLayout.jsx
│   │   └── ProtectedRoute
│   │       └── ProtectedRoute.jsx
│   ├── context
│   │   ├── AuthContext.jsx
│   │   └── AuthContextState.js
│   ├── data
│   │   ├── constants.js
│   │   ├── hostProfiles.js
│   │   ├── listingDetails.js
│   │   └── listingImages.js
│   ├── hooks
│   │   └── useManageListings.js
│   ├── pages
│   │   ├── Admin
│   │   │   └── ViewListings.jsx
│   │   ├── Dashboard
│   │   │   ├── Dashboard.css
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ListingBoard.jsx
│   │   │   ├── ListingForm.css
│   │   │   ├── ListingForm.jsx
│   │   │   ├── ListingFormImages.jsx
│   │   │   └── listingFormUtils.js
│   │   ├── Home
│   │   │   ├── Home.css
│   │   │   └── Home.jsx
│   │   ├── Location
│   │   │   ├── Location.css
│   │   │   └── Location.jsx
│   │   ├── LocationDetails
│   │   │   ├── DetailsAmenities.jsx
│   │   │   ├── DetailsGallery.jsx
│   │   │   ├── DetailsReviews.jsx
│   │   │   ├── HostSection.jsx
│   │   │   ├── LocationDetails.css
│   │   │   ├── LocationDetails.jsx
│   │   │   ├── PoliciesSection.jsx
│   │   │   ├── ReservationPopup.jsx
│   │   │   ├── ReserveCard.jsx
│   │   │   └── StayCalendars.jsx
│   │   ├── Login
│   │   │   ├── Login.css
│   │   │   └── Login.jsx
│   │   └── Reservations
│   │       ├── Reservations.css
│   │       └── Reservations.jsx
│   ├── services
│   │   └── api.jsx
│   ├── utils
│   │   ├── apiError.js
│   │   ├── format.js
│   │   └── roles.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── eslint.config.js
├── index.html
├── package-lock.json
├── package.json
├── README.md
└── vite.config.js
```
