# CineSeat – Movie Ticket Booking

A clean and simple movie ticket booking experience inspired by BookMyShow. Built with Express, MongoDB, and EJS.

## Features

- Landing page feed with all available movies
- Individual movie detail pages with seat availability
- Secure sign-up and sign-in flows
- Interactive seat selection with ticket quantity limits
- Booking confirmation with generated ticket code
- Profile page listing user information and past tickets
- Admin dashboard for adding new movies

## Tech Stack

- Node.js + Express
- MongoDB + Mongoose
- EJS templating, vanilla CSS/JS
- Express-session with Mongo-backed store

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:
   ```
   MONGO_URI=mongodb://localhost:27017/movie_booking
   SESSION_SECRET=your_session_secret
   # Optional: comma-separated list of admin emails
   ADMIN_EMAILS=admin@example.com
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Visit `http://localhost:3000` in your browser.

## Notes

- To access the admin dashboard, ensure the account's email is present in `ADMIN_EMAILS` before signing up.
- Seat availability is managed per movie; each seat can only be booked once.

Enjoy booking!

