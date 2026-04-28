# TicketFlix – Movie Ticket Booking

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

2. Create a `.env` file in the project root (copy from `.env.example`):
   ```
   PORT=3000
   MONGO_URI=mongodb://localhost:27017
   DB_NAME=movie_booking
   SESSION_SECRET=your_session_secret
   ADMIN_EMAILS=admin@example.com
   ```

## Phase-based setup

### Phase 1: Configure database connection

1. Ensure MongoDB is running locally, or provide a MongoDB Atlas URI in `MONGO_URI`.
2. Set `DB_NAME` (default: `movie_booking`) to keep data isolated in a dedicated database.

### Phase 2: Initialize database data

Run:
```bash
npm run db:init
```

This command:
- Creates/updates an admin user using `SEED_ADMIN_EMAIL` (fallback: first email from `ADMIN_EMAILS`)
- Seeds default movies if the movies collection is empty

Optional seed envs:
```bash
SEED_ADMIN_EMAIL=admin@example.com
SEED_ADMIN_PASSWORD=Admin@123
SEED_ADMIN_NAME=Admin
```

### Phase 3: Start application

Run:
```bash
npm run dev
```

Visit `http://localhost:3000`.

### Phase 4: Verify end-to-end flow

1. Sign up / Sign in.
2. Open any movie and book seats.
3. Confirm ticket is generated at `/tickets/:id`.
4. If signed in as admin, use `/admin` to add/edit/delete movies.

## Notes

- To access the admin dashboard, ensure the account's email is present in `ADMIN_EMAILS` before signing up.
- Seat availability is managed per movie; each seat can only be booked once.

Enjoy booking!

