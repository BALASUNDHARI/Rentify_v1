# Rentify

Rentify is a campus-focused rental marketplace prototype with a trust-first onboarding flow.

## What is implemented

- Student and end-user signup with campus email validation
- OTP verification flow
- Admin approval queue for campus account review
- Protected end-user dashboard showing verification state
- Protected admin dashboard for approve/reject actions
- JWT-based login and session restoration

## Frontend routes

- `/` landing page
- `/signup` end-user registration
- `/verify` OTP verification
- `/login` user/admin login
- `/dashboard` protected end-user dashboard
- `/admin` protected admin dashboard

## Backend API

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/verify-otp`
- `POST /api/auth/resend-otp`
- `GET /api/auth/me`
- `GET /api/admin/dashboard`
- `PATCH /api/admin/users/:userId/review`

## Run locally

### Frontend

```bash
npm install
npm run dev
```

### Backend

1. Copy `Backend/.env.example` to `Backend/.env`
2. Update MongoDB and secret values if needed
3. Start the API:

```bash
cd Backend
npm install
npm start
```

The Vite dev server proxies `/api` requests to `http://localhost:5000`.

## Default admin account

If no matching admin exists, the backend seeds one on startup using these defaults:

- Email: `admin@rentify.local`
- Password: `Admin@12345`

Change them in `Backend/.env` before using this outside local development.

## Development OTP note

In non-production mode the backend returns `devOtp` in the register/resend responses so you can test the OTP flow without wiring an email provider yet.


Test credentials
for Admin

Email: admin@rentify.local
Password: Admin@12345
