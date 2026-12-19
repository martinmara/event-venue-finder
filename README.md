# Gather — Event Venue Finder

A React and Node.js venue marketplace. Guests can filter venues by city, date, capacity, venue style, and budget; save favorites; see owner-managed open dates; and send booking requests. Venue owners can create an account and venue listing, then update their public profile, availability, and booking requests from a private dashboard.

The first version uses an owner-managed calendar. Google, Outlook, and iCal connections are not wired up yet. Local preview data is labeled as sample data; seeded database venues are also marked as sample listings.

## Run the preview locally

```bash
npm install
npm run dev
```

The React site runs on Vite and proxies `/api` requests to the Express server. Without database variables, the API uses an in-memory preview account and sample venues:

- Email: `owner@gather.demo`
- Password: `demo1234`

Preview registrations, availability, and booking requests last for the current server run only. Saved venues stay in the browser. This mode is for exploring the interface, not for storing real venue accounts, availability, or inquiries.

## Use a MySQL database

1. Create a MySQL database and user in Hostinger hPanel.
2. Copy `.env.example` to `.env` for local work, then fill in the five `DB_*` values from hPanel.
3. Set `SEED_OWNER_EMAIL` and a `SEED_OWNER_PASSWORD` with at least 12 characters.
4. Run `npm run seed` to create the schema, clearly marked sample listings, and the initial owner login.

For an existing database, run `npm run migrate` once to add the `booking_requests` table used by the owner inbox. This migration only creates that table and does not alter existing venue, owner, session, or availability rows.

For a production database, configure the environment variables in Hostinger rather than uploading `.env`:

- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`

The server uses these individual `DB_*` variables as its only database configuration source. For a database hosted on the same Hostinger account, set `DB_HOST=127.0.0.1` and `DB_PORT=3306`; the `srvNNNN.hstgr.io` address is for remote connections. `DATABASE_URL` is ignored; the app logs that it is ignored when present. The server binds to `0.0.0.0` and uses the hosting platform's `PORT`; it falls back to `3000` only when `PORT` is undefined locally.

Once connected, self-service owner registration creates a database-backed venue listing and owner account. Passwords are stored as scrypt hashes, and owner sign-ins use HTTP-only session cookies. The dashboard lets owners edit their listing, manage open dates, and review requests. `npm run add-venue` remains available for creating an account from the command line. Seeded listings are examples and should be replaced before launch.

## Deploy on Hostinger

Push this folder to a GitHub repository and create a Node.js Web App in Hostinger. Use:

- Build command: `npm run build`
- Output directory: `dist`
- Entry file: `server/index.js`
- Node.js 20 or newer

Set the production database environment variables in hPanel and set `NODE_ENV` to `production`. Express serves the built React app and the `/api` endpoints from the same Node process.

Booking requests are stored for owners to review and track as new, reviewing, accepted, or declined. A request does not reserve the date or charge a payment; the venue confirms the booking directly with the guest.
