# NovaMart — Mini Marketplace (MERN)

A polished mini marketplace for intern portfolios: auth, listings with image upload, search/filter, contact seller, cart with mock checkout, and admin hide/show.

## Stack

- **MongoDB** + **Express** + **React (Vite)** + **Node**
- **GSAP** hero and listing/card animations
- **Tailwind CSS v4** dark UI

## Prerequisites

- Node 18+
- **MongoDB** — pick one option below (no Docker required)

### Option A — MongoDB Atlas (recommended, free tier)

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. Database → Connect → Drivers → copy the connection string.
3. In `server/.env`, set:
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/mini-marketplace?retryWrites=true&w=majority
   ```
   Replace `<user>`, `<password>`, and `<cluster>`. URL-encode special characters in the password.

### Option B — MongoDB on your Mac (Homebrew)

```bash
brew tap mongodb/brew
brew install mongodb-community@7
brew services start mongodb-community@7
```

Keep the default in `server/.env`:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/mini-marketplace
```

Check it’s running: `brew services list` should show `mongodb-community@7` as **started**.

## Setup

```bash
cd server && cp .env.example .env && npm install
cd ../client && npm install
cd .. && npm run seed   # optional demo users + listings
```

## Run

Terminal 1:

```bash
cd server && npm run dev
```

Terminal 2:

```bash
cd client && npm run dev
```

Open **http://localhost:5173**

## Demo accounts (after seed)

| Role   | Email               | Password   |
|--------|---------------------|------------|
| Admin  | admin@market.local  | admin123   |
| Seller | seller@market.local | seller123 |
| Buyer  | buyer@market.local  | buyer123   |

## Features

- Register / login (JWT)
- Create listing with up to 5 images (multipart upload)
- Search, category, condition, price range, sort
- Contact seller (messages API + inbox on seller via `/messages/inbox`)
- Cart + **mock checkout** (generates `MOCK-` payment ref)
- Admin panel: hide/show listings (`isHidden`)

## API base

`http://localhost:5001/api` — proxied through Vite in development.
# Novamart
