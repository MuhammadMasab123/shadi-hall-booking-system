# Shadi Hall Booking System

University Web Technologies project — hall booking for 3 stakeholders: **Admin, Customer, Hall Manager**.

## Stack

- **Frontend:** React + Vite + Bootstrap 5, React Hook Form + Zod validation (English error messages), **react-router-dom** for protected routing
- **Backend:** Express + CORS + Mongoose, MongoDB Atlas
- **Auth:** JWT (login token, 1-day expiry) + role-based authorization

## Flow

```
React -> Axios (src/api.js) -> Express server (index.js)
  -> Routes (backend/routes/) -> Controller (backend/controllers/)
  -> Model (backend/models.js) -> MongoDB Atlas
```

## Features

- Landing page (navbar, carousel, hall cards, services)
- 14 forms, each a separate React component: Signup, Login, Forgot Password, Search Hall, Availability Check, Booking, Payment, Add Hall, Edit Hall, Add Service/Package, Profile Update, Change Password, Contact Us, Feedback/Review
- CRUD: Manage Data page (View / Edit / Delete) for Halls, Bookings and Users
- Authentication: login returns a JWT token, frontend saves it in localStorage and sends it as `Authorization: Bearer <token>` on every request
- Authorization: Booking/Payment — Customer only; Add/Edit Hall and Add Service — Admin + Hall Manager; Users/Payments/Services/Contact/Feedback view/delete — Admin only

## Run it

### Backend

```bash
cd backend
npm install
npm start
```

Create `backend/.env` first (see `.env.example`):

```
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.xxxxx.mongodb.net/shadihall
JWT_SECRET=<redacted>
```

Server runs on http://localhost:5000 — expect `MongoDB Atlas connected`.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

App runs on http://localhost:5173. Signup first, then Login, then try Booking or Manage Data.

## Test the roles

- Login as **Customer** → Booking works, Add Hall gives 403, Manage Data button is hidden.
- Login as **Admin** → Add Hall works, Booking gives 403, Manage Data shows all tables.
- Without login → "Please login first" (401).

## Protected Routing (frontend, react-router-dom) — NEW 2026-11-30

Har form ka apna URL hai. `src/components/ProtectedRoute.jsx` har protected page se pehle token + role check karta hai:

| Route | Page | Kaun khol sakta hai | Bina login / galat role ho to |
|---|---|---|---|
| `/` | Landing Page | Sab | — |
| `/forms` | All Forms list | Sab (links role ke hisaab se) | — |
| `/signup` | Signup Form | Sab | — |
| `/login` | Login Form | Sab | — |
| `/forgot-password` | Forgot Password Form | Sab | — |
| `/search` | Search Hall Form | Sab | — |
| `/availability` | Availability Check Form | Sab | — |
| `/contact` | Contact Us Form | Sab | — |
| `/feedback` | Feedback / Review Form | Sab | — |
| `/booking` | Booking Form | Customer only | `/login` pe redirect + message |
| `/payment` | Payment Form | Customer only | `/login` pe redirect + message |
| `/profile` | Profile Update Form | Koi bhi logged-in user | `/login` pe redirect + "Please login first" |
| `/change-password` | Change Password Form | Koi bhi logged-in user | `/login` pe redirect + "Please login first" |
| `/add-hall` | Add Hall Form | Admin + Hall Manager | `/login` pe redirect + "Not allowed" message |
| `/edit-hall` | Edit Hall Form | Admin + Hall Manager | `/login` pe redirect + "Not allowed" message |
| `/add-service` | Add Service / Package Form | Admin + Hall Manager | `/login` pe redirect + "Not allowed" message |
| `/manage-data` | Manage Data (View / Edit / Delete) | Admin + Hall Manager | `/login` pe redirect + "Not allowed" message |

- Navbar mein links bhi role ke hisaab se dikhte hain (Customer ko Booking/Payment, Admin/Hall Manager ko Add Hall/Edit Hall/Add Service/Manage Data).
- Token expire ho jaye (1 din) to ProtectedRoute logout karke `/login` pe bhej deta hai — "Session expired - please login again".
- **Honest baat:** ye guard sirf UI level ka hai. Asli hifazat backend karta hai — `verifyToken` (bina token 401) aur `authorizeRole` (galat role 403). Koi bhi seedha backend API call karke frontend guard ko bypass kar sakta hai, lekin backend usay data nahi dega.

## Auth fix - role sirf database se (2026-11-27, staged - approval ke baad use karo)

**Masla tha:** login pe role dropdown se select hota tha aur token mein wahi role daal diya jata tha - koi bhi User signup kar ke login pe Admin pick kar leta tha. Signup mein crafted request se `role: Admin` bhi bheja ja sakta tha.

**Fix:**
- `backend/auth.js` - `createToken(user)` mein role sirf `user.role || user.userType` se aata hai.
- `backend/controllers/authController.js` - login `req.body.role` ignore karta hai; signup sirf name/email/phone/userType/password leta hai, `role` hamesha `userType` hota hai, Admin signup 400 deta hai.
- Login form se "Login As" dropdown hata diya - login sirf email + password se hota hai.
- `backend/seed-admin.js` - pehla Admin banane ke liye (signup se Admin nahi banta).

**Pehla Admin banao (ek dafa):** backend `.env` mein `ADMIN_EMAIL` + `ADMIN_PASSWORD` likho, phir `cd backend && node seed-admin.js`. Phir us email se login karo.

**Test karo:** login request mein `{"role": "Admin"}` bhej ke bhi dekho - token mein role Customer/User hi aayega (jo database mein hai), Admin nahi. Purane saved token logout kar ke naya login karo - purana token ab bhi 1 din tak valid rehta hai, is liye test hamesha fresh login se karo.

## Password hashing + JWT (updated 2026-12-02)

- Passwords are stored with **bcrypt** (`bcrypt.hash(password, 10)`) — never plain text. Login checks with `bcrypt.compare`.
- JWT signing/verification lives in **`backend/utils/tokens.js`** (`signAccessToken` / `verifyAccessToken`, HS256, expiry from `JWT_EXPIRES_IN`, default `1d`).
- **Fail fast:** the server exits if `MONGODB_URI` or `JWT_SECRET` is missing from `backend/.env` — there is no fallback secret any more.
- **If you already have users in Atlas with plain-text passwords, run the migration once** (otherwise they cannot log in):
  1. `cd backend && npm install`
  2. `node scripts/hashPasswords.js` (safe to re-run — already-hashed passwords are skipped)
  3. `npm start`
- New Admin seeding (`node seed-admin.js`) also hashes the admin password.
- Frontend: if the token expires (401), the app clears the token and sends you back to `/login`.
