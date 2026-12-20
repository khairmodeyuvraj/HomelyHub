# HomelyHub Implementation Status & Plan

## 1. Repository Inspection Summary

Currently, the repository contains the `backend/` Express + Mongoose application completed through Day 12, connected to a live MongoDB Atlas database containing 31 properties, 3 users, and 2 bookings. There is no `frontend/` directory, `README.md`, or `.env.example` yet.

---

## 2. What Already Works

- **Backend Server & Database (`backend/src/index.js`, `backend/src/utils/db.js`)**:
  - Express 5 server starts on `PORT` (`8080`), parses JSON (`100mb`), URL-encoded bodies, and cookies (`cookie-parser`).
  - Connects to MongoDB Atlas via `MONGODB_URI`.
- **Property Read API (`backend/src/routes/propertyRouter.js`, `backend/src/Controllers/propertyController.js`)**:
  - `GET /api/v1/rent/listing` returns paginated properties with `status`, `no_of_responses`, and `data`.
  - `GET /api/v1/rent/listing/:id` returns a single property by ID.
- **Core Authentication (`backend/src/Controllers/authController.js`, `backend/src/routes/userRoutes.js`, `backend/src/utils/token.js`)**:
  - `POST /api/v1/rent/user/signup` creates a user with bcrypt-hashed password (`User` pre-save hook), default avatar URL, and sets an `httpOnly` `jwt` cookie.
  - `POST /api/v1/rent/user/login` validates credentials and issues an `httpOnly` `jwt` cookie + response payload.
  - `protect` middleware verifies JWTs from `Authorization: Bearer` header or `jwt` cookie and checks password change timestamps.
- **Booking Endpoints (Scaffolded) (`backend/src/routes/bookingRouter.js`, `backend/src/Controllers/bookingController.js`)**:
  - `GET /api/v1/rent/user/booking/` (`protect`), `GET /api/v1/rent/user/booking/:bookingId` (`protect`), `POST /api/v1/rent/user/booking/create-order` (`protect`), and `POST /api/v1/rent/user/booking/verify-payment` (`protect`) are wired.
- **Utility Modules**:
  - `backend/src/utils/ImagekitIO.js` initializes ImageKit with environment keys.
  - `backend/src/utils/mail.js` configures Mailgen + Nodemailer.

---

## 3. What Is Partially Complete or Has Bugs

1. **CORS Not Enabled (`backend/src/index.js`)**:
   - `cors` is imported but `app.use(cors(...))` is never registered, blocking cross-origin frontend requests with `credentials: true`.
2. **Schema Mismatches vs. Seeded MongoDB Documents (`backend/src/Models/propertyModel.js`)**:
   - Seeded MongoDB properties use `maximumGuest`, `amenities`, `extraInfo`, `address.pincode`, `chekInTime`, and `chekOutTime`, and include `propertyType` values `["Guest House", "House", "Flat", "Hotel"]`, `roomType` values `["Entire Home", "Anytype", "Room", "Entire home"]`, and `amenities.name` values such as `Kitchen`, `Wifi`, `Free Parking`, `Ac`/`AC`, `Tv`, `Pool`, `Washing Machine`.
   - `propertyModel.js` currently defines `maxGuests`, `aminities`, `extrainfo`, `address.pinCode`, `checkInTime`, `checkOutTime`, and restrictive enums that do not match existing documents.
3. **Search & Filter Issues (`backend/src/utils/APIFeatures.js`, `backend/src/Controllers/propertyController.js`)**:
   - Date availability filter compares BSON `Date` fields (`currentBookings.fromDate/toDate`) against raw query strings instead of `Date` objects, so date-overlap filtering fails.
   - `guests`, `minPrice`, and `maxPrice` are passed as strings rather than explicit numbers.
   - `amenities` filter only wraps non-arrays in `[val]`, failing for comma-separated strings (`Wifi,Pool`).
   - `address.area` in DB contains spaces/mixed case (`"East Coast Road"`), whereas search normalizes input to lowercase without spaces (`"eastcoastroad"`), causing missed area matches.
   - `getProperties` executes an unused `await Property.find()` query and does not return total count for pagination.
   - `getProperty` returns `200` with `data: null` when a valid ObjectId does not match any document.
4. **Booking Model & Controller Bugs (`backend/src/Models/bookingModel.js`, `backend/src/Controllers/bookingController.js`)**:
   - `bookingModel.js` uses `bookingSchema.pre('/^find/', ...)` (a string instead of regex `/^find/`), `path: property` (unquoted identifier `property` that throws a `ReferenceError` if the hook runs), and `select: "maximumGuests ..."` instead of `"maximumGuest ..."`.
   - `bookingController.js` imports `../Models/BookingModel.js` (casing mismatch on case-sensitive OSes).
   - `getBookingDetails` reads `req.params.id` while `bookingRouter.js` defines `:bookingId`, and does not enforce ownership (`booking.user === req.user._id`).
   - `verifyPayment` does **not** check for overlapping `currentBookings` dates, does **not** verify property existence, guest capacity, or `toDate > fromDate`, and trusts client-supplied `price` and `numberOfNights`.
   - Payment flow is a mock/dev simulation (`order_` / `pay_` IDs, `forceStatus`); it needs clear dev/mock semantics rather than pretending to be live Razorpay.
5. **Email Utility Bugs (`backend/src/utils/mail.js`)**:
   - Line 33 uses `process.emit.MAILTRAP_SMTP_PORT` (typo for `process.env.MAILTRAP_SMTP_PORT`).
   - Line 37 reads `process.env.MAILTRAP_SMTP_PASS`, while `.env` defines `MAILTRAP_SMTP_PASSWORD`.

---

## 4. What Is Missing

- **Backend User Account Endpoints (`authController.js`, `userRoutes.js`)**:
  - `GET /api/v1/rent/user/me` (restore session on startup)
  - `GET /api/v1/rent/user/logout` (clear `jwt` cookie)
  - `PATCH /api/v1/rent/user/updateMe` (profile + ImageKit avatar upload)
  - `PATCH /api/v1/rent/user/updateMyPassword`
  - `POST /api/v1/rent/user/forgotPassword`
  - `PATCH /api/v1/rent/user/resetPassword/:token`
- **Backend Property Creation & Owner Endpoints (`propertyController.js`, `propertyRouter.js`)**:
  - `POST /api/v1/rent/listing/new` (or `POST /api/v1/rent/listing`) protected route with ImageKit multi-image upload, validation, and geocoding/coordinates or address handling.
  - `GET /api/v1/rent/listing/my-listings` (optional helper for owner dashboard/listings).
- **Backend AI Features (`groq-sdk`)**:
  - `POST /api/v1/rent/ai/trip-genie` — validates destination, budget, days, guests, interests; calls Groq for structured JSON itinerary; validates/parses JSON safely; normalizes destination & matches up to 6 properties within per-night budget and guest capacity.
  - `POST /api/v1/rent/ai/generate-description` (protected) — generates concise 3–4 sentence property description strictly from owner-supplied facts without fabricating amenities/claims.
- **Entire Frontend Application (`frontend/`)**:
  - React + Vite + Redux Toolkit + React Router + Axios (`withCredentials: true`) + Ant Design + Leaflet.
  - Home/property grid with search bar, date-aware availability, filters, pagination, and polished cards.
  - Property details page with image gallery, amenities, pricing, check-in/out info, Leaflet map, and booking widget.
  - Full auth flow: Signup, Login, Forgot Password, Reset Password, Protected Routes, Profile, Edit Profile, Avatar Upload, Update Password.
  - Booking confirmation summary + dev/mock payment confirmation, My Bookings / My Trips, and Booking Detail view.
  - Owner "List Your Property" page with ImageKit image uploads/previews and "Write with AI" description generator.
  - AI Trip Genie page displaying structured day-by-day itinerary + up to 6 recommended HomelyHub stays.
- **Documentation, Env Template, & Tests**:
  - Root/project `README.md` and `.env.example` (no secrets).
  - Unit/integration tests for date-overlap validation and AI response parsing/validation.

---

## 5. Prioritized Implementation Plan

1. **Backend Stabilization & API Completion (Phases 1–4 prep)**:
   - Configure `cors` with `credentials: true` and frontend origin.
   - Align `propertyModel.js`, `APIFeatures.js`, and `bookingModel.js` with live MongoDB documents and fix existing bugs (`bookingSchema.pre(/^find/)`, `req.params.bookingId`, `mail.js` env typos, date-overlap query using `Date` objects, safe `getProperty` 404).
   - Add missing auth routes (`/me`, `/logout`, `/updateMe`, `/updateMyPassword`, `/forgotPassword`, `/resetPassword/:token`).
   - Add safe booking validation (date overlap check, guest capacity check, server-side price calculation, ownership check on booking detail) while keeping existing `/create-order` and `/verify-payment` paths compatible and honestly marked as dev/mock confirmation.
   - Add protected owner property creation endpoint (`POST /api/v1/rent/listing`) with ImageKit uploads.
2. **Backend AI Features (Phases 5–6)**:
   - Install `groq-sdk` in `backend/`.
   - Implement modular AI service utilities (strict JSON itinerary parsing + validation, grounded property description prompt) and endpoints (`/api/v1/rent/ai/trip-genie`, `/api/v1/rent/ai/generate-description`).
3. **Frontend Foundation & Redux Store**:
   - Scaffold `frontend/` with Vite + React, `@reduxjs/toolkit`, `react-redux`, `react-router-dom`, `axios`, `antd`, `leaflet`, `react-leaflet`, `lucide-react`.
   - Configure `store.js` and `main.jsx`, Axios client (`withCredentials: true`), and startup `loadCurrentUser` (`/me`) restoration.
4. **Frontend Pages & End-to-End Integration**:
   - Phase 1: Property grid, search bar (city, dates, guests), filter modal/drawer, pagination, property details with Leaflet map.
   - Phase 2: Login, Signup, Forgot/Reset Password, ProtectedRoute, Logout.
   - Phase 3: Profile, Edit Profile, Update Avatar, Update Password, My Bookings, Booking Detail.
   - Phase 4: Owner Property Listing form with multi-image upload/previews + Booking confirmation flow.
   - Phase 5 & 6: Trip Genie page + "Write with AI" button in Property Listing form.
5. **Testing, Documentation & Verification**:
   - Add automated Node test suite (`node --test`) covering booking date-overlap logic, server-side booking validation, and AI Trip Genie JSON parsing/normalization.
   - Add `.env.example` and comprehensive `README.md`.
   - Run backend startup checks, tests, frontend production build (`npm run build`), and end-to-end API/UI verification.
