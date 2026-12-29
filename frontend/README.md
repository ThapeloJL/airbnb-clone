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
  * **Right Column (Dynamic Cost Calculator):** Live calculation of `price × nights`, weekly discount, cleaning fee, service fee, and occupancy taxes based on date pickers and guest count, connected to a **Reserve** button that posts bookings to MongoDB.

---

## Tech Stack

* **Frontend:** React.js (Vite), React Router DOM, Axios, CSS3
* **Backend API:** Node.js, Express.js, MongoDB, Mongoose, JWT


## Project 