# HomelyHub — AI-Powered Property Booking Platform (MERN)

HomelyHub is a full-stack accommodation search, booking, and hosting platform built with the MERN stack, Redux Toolkit, Ant Design, Leaflet, ImageKit, and Groq AI.

## Core Features

- **Property Discovery & Search**: Search by destination (`city` / `state` / `area`), check-in & check-out dates (`dateIn` / `dateOut`), and guest count (`guests`), plus filter by price range, property type, room type, and amenities with pagination.
- **Date-Aware Availability & Double-Booking Prevention**: Search queries hide properties with overlapping bookings, and booking confirmation atomically checks `currentBookings` overlap (`fromDate < requestedTo && toDate > requestedFrom`) before saving.
- **Interactive Property Details**: Photo gallery, pricing, amenities, check-in/out timings, house rules, Leaflet map view, and sticky reservation calculator.
- **Authentication & Account Management**: Cookie-based JWT auth (`httpOnly`), signup, login, logout, session restore (`/me`), edit profile, ImageKit avatar upload, password update, and email-based forgot/reset password.
- **Bookings & My Trips**: Booking summary review, honest development/mock confirmation mode (no live payment charged), **My Bookings** list, and detailed booking view.
- **Owner Property Listing + ImageKit**: Authenticated hosts can create properties with >= 6 uploaded ImageKit images (or image URLs), map pin selection, amenities, and check-in rules.
- **AI Property Description Generator**: Owners can click **Write with AI** to draft a concise 3–4 sentence description strictly from facts entered in the form without inventing unverified amenities or claims.
- **AI Trip Genie**: Generates structured JSON day-by-day itineraries (morning, afternoon, evening) via Groq and recommends up to 6 matching HomelyHub stays within the user's destination, guest capacity, and calculated per-night budget (`totalBudget / days`).

---

## Tech Stack

- **Frontend**: React 18 + Vite, Redux Toolkit, React Router v6, Axios (`withCredentials: true`), Ant Design v5, Leaflet + React-Leaflet, Lucide React
- **Backend**: Node.js, Express 5, Mongoose 9 (MongoDB Atlas), JWT (`httpOnly` cookies), bcrypt, Mailgen + Nodemailer, ImageKit SDK, Groq SDK

---

## Prerequisites

- Node.js `>= 18` (tested on Node `24.x`)
- MongoDB Atlas or local MongoDB instance
- ImageKit account (for image uploads)
- Mailtrap / SMTP credentials (for password reset emails)
- Groq API key (for Trip Genie & AI property descriptions)

---

## Setup & Run Instructions

### 1. Configure Environment Variables

Copy the example environment file into `backend/.env`:

```bash
cp backend/.env.example backend/.env
```

Fill in the required variables in `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | Backend server port (default `8080`) |
| `FRONTEND_URL` | Allowed CORS origin(s), e.g. `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Secret key for signing JWTs |
| `JWT_EXPIRES_IN` | JWT expiry (e.g. `90d`) |
| `JWT_COOKIE_EXPIRES_IN` | Cookie expiry in days (e.g. `90`) |
| `MAILTRAP_SMTP_HOST` | SMTP host for reset emails |
| `MAILTRAP_SMTP_PORT` | SMTP port (e.g. `2525`) |
| `MAILTRAP_SMTP_USER` | SMTP username |
| `MAILTRAP_SMTP_PASSWORD` | SMTP password |
| `IMAGEKIT_PUBLICKEY` | ImageKit public key |
| `IMAGEKIT_PRIVATEKEY` | ImageKit private key |
| `IMAGEKIT_URLENDPOINT` | ImageKit URL endpoint |
| `GROQ_API_KEY` | Groq API key (keep server-side only) |
| `GROQ_MODEL` | Optional Groq model override (default `openai/gpt-oss-120b`) |

### 2. Install Dependencies & Start Backend

```bash
cd backend
npm install
npm run dev
```

The backend runs on `http://localhost:8080`.

### 3. Install Dependencies & Start Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` and proxies `/api` requests to `http://localhost:8080`.

### 4. Production Build (Frontend)

```bash
cd frontend
npm run build
```

---

## Testing

Run backend unit tests (booking date-overlap logic, pricing calculation, and AI itinerary parsing/validation):

```bash
cd backend
npm test
```

---

## Known Limitations & Future Enhancements

- **Development/Mock Booking Confirmation**: No live Razorpay credentials are configured; `/create-order` and `/verify-payment` run an explicit development/mock confirmation flow. To enable Razorpay later:
  1. Install `razorpay` in `backend/` and add `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` to `backend/.env`.
  2. Create real Razorpay orders in `createOrder` and verify `razorpay_signature` with HMAC-SHA256 in `verifyPayment` before writing the booking.
  3. Load Razorpay Checkout in `PropertyDetailPage.jsx`.
- **Map Coordinates for Seeded Properties**: Existing seeded properties without explicit `coordinates` fall back to city-center coordinates on the Leaflet map; newly created listings store exact map pin coordinates chosen by the owner.
- **Groq API Key**: AI endpoints return HTTP `503` with a descriptive message if `GROQ_API_KEY` is not set in `backend/.env`.
