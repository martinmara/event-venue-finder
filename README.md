# Gather — Event Venue Finder

A React and Node.js venue marketplace MVP. Guests can search current open dates, location, and capacity. Venue owners can sign in and mark dates open or unavailable; those dates feed the public listing.

The first version uses an owner-managed calendar. Google, Outlook, and iCal connections are not wired up yet. Local preview data is labeled as sample data; seeded database venues are also marked as sample listings.

## Run the preview locally

```bash
npm install
npm run dev
```

The React site runs on Vite and proxies `/api` requests to the Express server. Without database variables, the API uses an in-memory preview account and sample venues:

- Email: `owner@gather.demo`
- Password: `demo1234`

Preview changes last for the current server run only. This mode is for exploring the interface, not for storing real venue availability.

## Use a MySQL database

1. Create a MySQL database and user in Hostinger hPanel.
2. Copy `.env.example` to `.env` for local work, then replace the `DATABASE_URL` template with the connection details from hPanel.
3. Set `SEED_OWNER_EMAIL` and a `SEED_OWNER_PASSWORD` with at least 12 characters.
4. Run `npm run seed` to create the schema, clearly marked sample listings, and the initial owner login.

For a production database, configure the environment variables in Hostinger rather than uploading `.env`:

- `NODE_ENV=production`
- `DATABASE_URL` (a MySQL connection URL; URL-encode reserved characters in the password)

Once connected, owner sign-ins use database-backed accounts and session cookies. Run `npm run add-venue` to create a venue listing and its first owner account; the owner can then sign in and manage open dates. The seeded listings are examples and should be replaced before launch.

## Deploy on Hostinger

Push this folder to a GitHub repository and create a Node.js Web App in Hostinger. Use:

- Build command: `npm run build`
- Output directory: `dist`
- Entry file: `server/index.js`
- Node.js 20 or newer

Set the production database environment variables in hPanel and set `NODE_ENV` to `production`. Express serves the built React app and the `/api` endpoints from the same Node process.

The current MVP treats an open date as available for inquiries. It does not reserve dates or prevent two inquiries from choosing the same date; booking and payment workflows can be added as a later step.
