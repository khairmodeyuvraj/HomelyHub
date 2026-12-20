# HomelyHub - AI Powered Property Booking Platform

HomelyHub is a full-stack MERN application for finding stays, listing properties, managing bookings, and planning trips. It combines date-aware property search and booking workflows with Groq-powered AI tools for trip itineraries and property-description drafting.

> **Live demo:** Add your deployed application URL here before submission.  
> **Demo video:** Add your short walkthrough URL here before submission.

## Problem It Solves

Finding accommodation can involve comparing many sites, checking availability manually, and planning a trip separately. Property owners also need a simple way to publish complete listings. HomelyHub brings these tasks into one application: travellers can search and book available stays, while owners can create listings and use AI assistance to draft descriptions.

## Features

- **Property discovery and search** - Search by destination, dates, and guest count; filter by price, property type, room type, and amenities; paginate results.
- **Date-aware availability** - Properties with overlapping bookings are excluded from date-specific searches, and booking creation validates the dates again to prevent double booking.
- **Property details** - View images, pricing, amenities, check-in/check-out information, house rules, a Leaflet map, and a reservation price calculator.
- **Authentication and profiles** - Cookie-based JWT authentication with signup, login, logout, current-user restoration, profile updates, avatar upload, password changes, and password-reset emails.
- **Bookings and My Trips** - Review a booking summary, confirm a development-mode booking, and view booking lists and individual booking details.
- **Host property listings** - Authenticated owners can add properties, upload images to ImageKit, set amenities and house rules, and choose a map location.
- **AI property descriptions** - Hosts can draft a concise 3-4 sentence description from the facts entered in the listing form.
- **AI Trip Genie** - Generates a structured day-by-day itinerary and recommends up to six matching HomelyHub stays based on destination, budget, days, guests, and interests.

## Screenshots and Demo

Add current screenshots before submitting the repository. A useful minimum set is:

1. Property search/results page
2. Property-details and booking page
3. Host property-listing page
4. AI Trip Genie result

Store them in `docs/screenshots/` and replace the paths below with your actual filenames:

```md
![Property search](https://drive.google.com/file/d/1dGJQ0qJJYXRbXULR14yNsCtPTkaUCLYg/view?usp=sharing)
![Property details](https://drive.google.com/file/d/1QEbAZ8lKUzNDMSp7aZE6RyykylYlA7Dw/view?usp=sharing)
![AI Trip Genie](https://drive.google.com/file/d/1v09ZBZNhDMJsRlm_2ypaImpjlGHXFbgd/view?usp=sharing)
```

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, Redux Toolkit, React Router v6, Axios, Ant Design, Leaflet, React-Leaflet, Lucide React |
| Backend | Node.js, Express 5, MongoDB, Mongoose 9 |
| Authentication | JWT stored in HTTP-only cookies, bcrypt |
| Integrations | ImageKit, Groq SDK, Nodemailer, Mailgen |
| Testing and tools | Jest or the existing backend test runner, Postman, Git, Code0 |

## Application Architecture

```mermaid
flowchart LR
    U[User] --> F[React and Vite Frontend]
    F -->|Axios with credentials| A[Express REST API]
    A --> M[(MongoDB Atlas)]
    A --> I[ImageKit]
    A --> G[Groq API]
    A --> E[SMTP Email Service]

    F --> R[Redux Toolkit Store]
    R --> A
```

### Main Data Models

- **User** - Account details, password hash, avatar, reset-token data, and host/traveller identity.
- **Property** - Host reference, location, images, price, capacity, amenities, rules, coordinates, and booked date ranges.
- **Booking** - Traveller, property, check-in/check-out dates, guests, pricing, and booking/payment status.

### Core User Flows

1. A traveller signs up or logs in, searches for available properties, reviews property details, confirms a booking, and finds it later in **My Bookings**.
2. A host signs in, creates a property listing, uploads images, optionally drafts a description with AI, and publishes the property.
3. A traveller opens **AI Trip Genie**, enters destination, budget, days, guests, and interests, then receives a day-by-day itinerary and matching stays.

## Project Structure

```text
HomelyHub/
├── backend/
│   ├── controllers/        # API request handlers
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routes
│   ├── middleware/         # Authentication and error handling
│   ├── utils/              # Shared utilities and integrations
│   ├── tests/              # Backend tests, when present
│   ├── .env.example
│   └── index.js            # Backend entry point
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── store/          # Redux slices and async actions
│   │   └── services/       # API configuration, when present
│   └── vite.config.js
├── docs/
│   └── screenshots/
└── README.md
```

## Prerequisites

- Node.js 18 or later (the project was tested with Node.js 24.x)
- MongoDB Atlas account or a local MongoDB instance
- ImageKit account for property and avatar uploads
- Mailtrap or SMTP credentials for password-reset emails
- Groq API key for AI Trip Genie and AI property descriptions

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-GITHUB-USERNAME/HomelyHub.git
cd HomelyHub
```

### 2. Configure backend environment variables

Create `backend/.env` from the example file.

**PowerShell (Windows):**

```powershell
Copy-Item backend/.env.example backend/.env
```

**macOS, Linux, or Git Bash:**

```bash
cp backend/.env.example backend/.env
```

Fill in `backend/.env` with your own credentials. Never commit this file.

| Variable | Purpose | Example / notes |
| --- | --- | --- |
| `PORT` | Backend server port | `8080` |
| `FRONTEND_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |
| `MONGODB_URI` | MongoDB connection string | MongoDB Atlas or local URL |
| `JWT_SECRET` | JWT signing secret | Use a long random value |
| `JWT_EXPIRES_IN` | JWT validity period | `90d` |
| `JWT_COOKIE_EXPIRES_IN` | Cookie validity in days | `90` |
| `MAILTRAP_SMTP_HOST` | SMTP server host | Supplied by your email provider |
| `MAILTRAP_SMTP_PORT` | SMTP server port | Often `2525` for Mailtrap |
| `MAILTRAP_SMTP_USER` | SMTP username | Supplied by your provider |
| `MAILTRAP_SMTP_PASSWORD` | SMTP password | Keep private |
| `IMAGEKIT_PUBLICKEY` | ImageKit public key | Supplied by ImageKit |
| `IMAGEKIT_PRIVATEKEY` | ImageKit private key | Keep server-side only |
| `IMAGEKIT_URLENDPOINT` | ImageKit URL endpoint | Supplied by ImageKit |
| `GROQ_API_KEY` | Groq API key | Keep server-side only |
| `GROQ_MODEL` | Optional Groq model override | Defaults to `openai/gpt-oss-120b` when not set |

### 3. Start the backend

```bash
cd backend
npm install
npm run dev
```

The API runs on `http://localhost:8080` by default.

### 4. Start the frontend

Open a second terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`. It proxies `/api` requests to the backend during local development.

### 5. Create a production build

```bash
cd frontend
npm run build
```

## Testing and Debugging

Run the backend tests for the booking date-overlap logic, pricing calculation, and AI itinerary parsing/validation:

```bash
cd backend
npm test
```

### Manual Test Checklist

- [ ] Create an account, log in, refresh the page, and confirm the session persists.
- [ ] Request a password reset and verify the reset link flow using a safe test email account.
- [ ] Search for a property by destination, dates, and guests.
- [ ] Verify filtering, pagination, loading states, and empty-search results.
- [ ] Open a property and verify the images, amenities, location, pricing, and check-in details.
- [ ] Create one booking, then attempt an overlapping booking for the same property and confirm it is rejected.
- [ ] Create a host listing and verify uploaded ImageKit images are displayed.
- [ ] Generate an AI property description and ensure it can be edited before saving.
- [ ] Generate an AI Trip Genie plan and verify an itinerary is returned even if no property matches are found.
- [ ] Run `npm run build` in the frontend before publishing changes.

## AI Development Experience - Code0

Code0 was used as an AI-assisted engineering workspace to understand the codebase, plan scoped changes, inspect affected files, and review changes before implementation. The final submission must contain only activities you actually completed. Replace every bracketed item below with your own specific evidence, dates, and outcome before submitting.

| Activity | How Code0 helped | What I independently verified | Final outcome |
| --- | --- | --- | --- |
| Project architecture analysis | [Describe how Code0 mapped the React, Express, MongoDB, Redux, and API flow.] | [List the routes, models, files, or flows you manually inspected.] | [State the actual result.] |
| Property discovery review | [Describe how Code0 located the listing, search, and property-detail data flow.] | [Describe the searches, filters, loading states, and detail views you tested.] | [State the actual result.] |
| Booking availability testing | [Describe how Code0 traced date-overlap validation and proposed focused tests.] | [Describe overlapping and non-overlapping bookings you tested.] | [State the actual result.] |
| Security and release review | [Describe Code0's review of secrets, authentication, builds, and README quality.] | [Describe how you verified `.env` was ignored and the production build passed.] | [State the actual result.] |

### Code0 Evidence to Keep

- Screenshots of Code0's repository view, plans, tasks, or diffs for the four activities above.
- Notes of the prompts used and what Code0 suggested.
- Test results and screenshots of the application after your manual verification.
- Git commits that show the final reviewed changes.

## Known Limitations and Future Enhancements

- **Development/mock booking confirmation** - No live Razorpay credentials are configured. The current `/create-order` and `/verify-payment` flow is explicitly for development/mock confirmation and does not charge a user.
- **Real payments** - A future Razorpay integration should create real orders, verify `razorpay_signature` using HMAC-SHA256 on the backend, and load Razorpay Checkout in the frontend before a booking is written.
- **Seeded-property coordinates** - Seeded properties without coordinates fall back to city-center coordinates on the Leaflet map. Newly created listings store the host-selected map pin.
- **AI availability** - AI endpoints return a safe HTTP `503` response if `GROQ_API_KEY` is absent from `backend/.env`.
- **Potential enhancements** - Reviews and ratings, booking cancellation, an admin dashboard, live payment processing, and deployment automation.

## Security Notes

- Keep `.env`, API keys, tokens, and database credentials out of Git.
- Use `.env.example` only for variable names and safe example values.
- Keep Groq, ImageKit private keys, SMTP credentials, and JWT secrets on the backend only.
- If a secret is pushed accidentally, revoke/rotate it immediately before continuing development.

## License

Add your preferred license before publication, for example the MIT License.
