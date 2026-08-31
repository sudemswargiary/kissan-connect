# 🌱 Kissan Connect — SIH 2026

**"From Farm to Market, Smarter."**

An AI-powered agricultural supply-chain platform prototype connecting Farmers/FPOs directly
with Buyers, built for Smart India Hackathon 2026.

This project is intentionally built with **simple, beginner-friendly tech** so a 2nd-year
CSE student can read, run, and explain every part of it:

- **Frontend:** Plain HTML + CSS + vanilla JavaScript (no React/build step — just open in a browser)
- **Backend:** Node.js + Express (JavaScript)
- **Database:** SQLite (real SQL, but stored as a single file — no server install needed)
- **Public APIs used:**
  - [Open-Meteo](https://open-meteo.com/) — free live weather on the Farmer Dashboard, no API key
  - [OpenStreetMap](https://www.openstreetmap.org/) via Leaflet.js — free map tiles on the Logistics page

---

## 📁 Project Structure

```
kissan-connect/
├── backend/                 # Node.js + Express API server
│   ├── config/db.js         # connects to the SQLite database
│   ├── controllers/         # business logic for each feature
│   ├── routes/               # API endpoint definitions
│   ├── middleware/           # error handling helper
│   ├── scripts/initDb.js     # builds the database from schema.sql + seed.sql
│   ├── utils/demoUsers.js    # the 4 demo login accounts
│   ├── server.js             # app entry point (also serves the frontend)
│   └── package.json
├── database/
│   ├── schema.sql             # table definitions (CREATE TABLE ...)
│   ├── seed.sql                # demo data (INSERT INTO ...)
│   └── kissan.db               # created automatically — the actual database file
└── frontend/                 # plain HTML/CSS/JS, no build tools required
    ├── css/style.css
    ├── js/                    # one .js file per page/feature
    └── *.html                 # one file per screen
```

---

## ▶️ How to run it (step by step)

You need **Node.js** installed (v18+ recommended) — https://nodejs.org

```bash
# 1. Go into the backend folder
cd backend

# 2. Install dependencies (only needed once)
npm install

# 3. Create the database from schema.sql + seed.sql (only needed once, or
#    any time you want to reset the demo data back to defaults)
npm run seed

# 4. Add your Razorpay TEST keys (free, no real money) - only needed once
cp .env.example .env
# then open .env and paste your keys from https://dashboard.razorpay.com/app/keys

# 5. Start the server
npm run dev
```

Now open **http://localhost:5000** in your browser. That's it — one server serves both
the API (`/api/...`) and the whole frontend, so there's nothing else to run.

> If `npm install` fails on `better-sqlite3` (it compiles a small native module), make sure
> you have a recent Node.js version and build tools installed. On Windows, `npm install --global windows-build-tools`
> (run as Administrator) usually fixes it; on Mac/Linux it normally just works.

### 💳 Setting up Razorpay (for UPI/Card payments)

1. Sign up at [dashboard.razorpay.com](https://dashboard.razorpay.com/signup) (free).
2. Make sure you're in **Test Mode** (toggle top-right of the dashboard).
3. Go to **Settings → API Keys → Generate Test Key**.
4. Copy the **Key Id** and **Key Secret** into `backend/.env`:
   ```
   RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
   RAZORPAY_KEY_SECRET=xxxxxxxxxxxxxxxxxxxxxxxx
   ```
5. Restart the server. On checkout, choose **UPI** or **Card** to open the real Razorpay
   Checkout popup. In Test Mode you can pay with Razorpay's
   [test card/UPI numbers](https://razorpay.com/docs/payments/payments/test-card-upi-details/)
   — no real money moves. **Cash on Delivery** skips Razorpay entirely and just confirms
   the order.

---

## 🧑‍🌾 Demo Logins

No passwords — this is a hackathon prototype. Go to **Login** and pick a role:

| Name | Role |
|---|---|
| Ramesh Kumar | Farmer |
| Brahmaputra Farmers FPO | Farmer/FPO |
| FreshMart Restaurant | Buyer |
| Kissan Connect Admin | Admin |

---

## 🎬 Suggested Demo Flow (for judges)

1. **Login as Ramesh Kumar (Farmer)** → Farmer Dashboard
2. Click **+ Add Produce** → add Tomato, 500 kg, ₹28/kg → toast confirms it's listed
3. Open **AI Demand Insights** (hamburger menu → AI & Intelligence) → shows demand chart (labelled Demo AI Prediction)
4. **Logout → Login as FreshMart Restaurant (Buyer)**
5. Go to **Marketplace**, search "Tomato", **Add to Cart**, quantity 300 kg
6. **Checkout** → order is created and appears in **My Orders**
7. On Buyer Dashboard, click **Run Supply Aggregation (Demo)** → shows the bulk order matched across multiple farmers/FPOs
8. Open **Logistics** (hamburger menu) → click **OPTIMIZE ROUTE** → distance drops from 126 km → 91 km
9. Open **Order Tracking** → click **Advance to Next Stage** repeatedly to show
   Order Placed → Confirmed → Produce Aggregated → Pickup Scheduled → In Transit → Delivered
10. **Login as Kissan Connect Admin** → Admin Dashboard shows platform-wide charts

---

## ⚠️ Important notes (read before your demo/judging)

- **All AI predictions are clearly labelled "Demo AI Prediction."** They come from a
  deterministic formula in `backend/controllers/forecastController.js`, NOT a trained ML
  model. This keeps the demo honest — swap that one file for a real model later.
- **Route optimization is simulated** in `backend/controllers/routeController.js` (fixed
  demo numbers matching the SIH brief: 126 km → 91 km, a 27.8% reduction). Replace with a
  real routing engine (Google OR-Tools / OSRM) later — nothing else in the app needs to change.
- **Payments run through Razorpay** (Test Mode) for UPI/Card, verified server-side via
  HMAC-SHA256 signature check in `backend/controllers/orderController.js`. Cash on Delivery
  skips the gateway and confirms the order directly. You must add your own free Razorpay
  test keys to `backend/.env` — see "Setting up Razorpay" above.

---

## 🔌 API Endpoints (for reference)

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/auth/demo-users` | list demo login accounts |
| POST | `/api/auth/login` | mock login |
| GET | `/api/products` | list produce (filters: category, location, search, farmerId) |
| POST | `/api/products` | farmer adds new produce |
| GET | `/api/products/:id` | single produce detail |
| GET | `/api/orders` | list orders (filters: buyerId, farmerId) |
| POST | `/api/orders` | place an order (single or bulk) |
| PATCH | `/api/orders/:id/status` | advance order status |
| GET | `/api/orders/:id/aggregate` | demo supply-aggregation breakdown |
| POST | `/api/orders/:id/pay` | confirm a Cash on Delivery order |
| POST | `/api/orders/:id/razorpay-order` | create a Razorpay order (for UPI/Card checkout) |
| POST | `/api/orders/:id/verify-payment` | verify Razorpay signature, mark order Paid/Confirmed |
| GET | `/api/forecast` | demo AI demand forecast |
| GET | `/api/route` | current logistics route (demo) |
| POST | `/api/route/optimize` | simulated route optimization |
| GET | `/api/analytics` | admin dashboard statistics |

---

## 🚀 Extending this later

- Add real authentication (JWT + bcrypt) instead of mock login
- Go live with Razorpay: switch Test Mode keys for Live Mode keys and complete KYC/activation
- Add Razorpay webhooks (`payment.captured`/`payment.failed`) as a server-side backup to the
  Checkout signature verification, for cases where the browser tab closes mid-payment
- Replace `forecastController.js` with a real ML model (Python microservice + REST call)
- Replace `routeController.js` with Google OR-Tools / OSRM
- Move from SQLite to PostgreSQL/MySQL for production scale
- Add image upload for produce photos (currently just an icon per category)

Built for SIH 2026. All data in this prototype is demo/mock data.
