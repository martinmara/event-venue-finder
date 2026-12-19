# Gather — events, venues, and tickets

Gather helps people find upcoming events, browse venues, request an open venue date, and list resale tickets. The public pages are in English. Events are created and published by administrators. Ticket listings stay private until an administrator approves them; buyers contact sellers directly.

Venue owners can register, edit their venue profile, update open dates, and review booking requests in the venue portal. The admin dashboard manages venue listings and event publishing, and reviews tickets.

## Local preview

```bash
npm install
npm run dev
```

Without database variables, the server uses in-memory sample data. Changes made in demo mode are lost when the server restarts. Local admin preview credentials are `admin@gather.demo` / `demo1234`; the demo venue portal is `owner@gather.demo` / `demo1234`.

## MySQL and Hostinger

Set these environment variables in Hostinger hPanel. Do not put production credentials in source code:

- `NODE_ENV=production`
- `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`

The app reads MySQL from the `DB_*` variables. `DATABASE_URL` is ignored. After the database connection works, run `npm run migrate` to create any missing venue, owner-session, availability, booking-request, event, ticket-listing, and event-to-venue tables. All migrations use `CREATE TABLE IF NOT EXISTS`, preserving existing rows and tables.

Hostinger Web App settings:

- Build command: `npm run build`
- Start command: `npm start`
- Build output: `dist`
- Node.js: 20 or newer

The server binds to `0.0.0.0` and uses the hosting platform's `PORT` value.

## Ticket exchange

Anyone can submit a listing for a published event. The listing is marked `pending` until an administrator approves it. Approved listings appear on the event page with seller contact details. Gather does not process payments or transfer tickets.
