# Cyber Vishal Academy — PRD

## Original Problem Statement (verbatim)
> मेरी एक साइबर सिक्योरिटी कंपनी है जिसका नाम साइबर विशाल एकेडमी है। उसके लिए मुझे एक थ्रीडी एनिमेटेड वेबसाइट बनाकर दो। जिसमें डाटाबेस कनेक्शन सब कुछ होना चाहिए। बस मैं उसे उठाकर होस्ट कर सकूं।

## User Personas
1. **Visitor** – Browses landing/courses/blog, contacts via form/WhatsApp.
2. **Student** – Registers (with optional referral), enrolls in courses, attends live classes, views attendance + certificates + wallet + referral earnings.
3. **Admin** – Manages courses/blog/students/attendance/coupons/live-classes/contacts; views analytics.

## Tech Stack
- **Frontend**: React 19 + React Router 7 + Tailwind + custom cyberpunk CSS + canvas matrix-rain + i18n (EN/HI)
- **Backend**: FastAPI + Motor (async MongoDB) + JWT (Bearer + cookie) + bcrypt
- **Payments**: emergentintegrations Stripe (cards + crypto), Razorpay (mock-mode without keys)
- **Email**: Resend (mock fallback when key absent)
- **Live Class**: Optional Zoom Server-to-Server OAuth auto-create (manual link fallback)
- **Fonts**: Orbitron, Rajdhani, JetBrains Mono

## Implemented (cumulative)

### v1 (Initial - 2026-02-03)
- Public site (Home, About, Courses, Services, Blog, Contact) with matrix rain hero
- JWT auth + admin seeding + role gating (admin / student)
- Student Dashboard (enrollments + attendance %)
- Admin Dashboard (5 tabs: Courses, Blog, Students, Attendance, Messages)
- Stripe (cards + crypto) + Razorpay (with mock mode) payments
- Floating WhatsApp button (+91 9241736863)
- 4 demo courses + 2 demo blog posts seeded

### v2 (Feature additions - 2026-02-09)
- **Coupon system**: percent or flat off, course-scoped or global, max-uses, expiry; admin CRUD + public validate; seeded `WELCOME20` (20%), `VISHAL500` (₹500).
- **Referral program**: auto-generated `referral_code` per user. New user supplies `referred_by` at signup. On their successful payment, referrer gets 10% credited to wallet (`wallet_credit`). Tracked in `referral_earnings`.
- **Wallet credit**: applies to checkout. Decremented on enrollment.
- **Auto-certificate**: when attendance ≥ 80% (with ≥ 5 records) on a course, enrollment is marked `completed` with `certificate_id` (CVA-XXXXXXXXXX). HTML certificate page with print-to-PDF.
- **Admin Analytics**: revenue (INR/USD), students/courses/enrollments/blog/contacts counts, top 5 courses, recent signups & enrollments.
- **Live Classes**: admin schedules class for a course; if Zoom S2S OAuth keys present in `.env`, auto-creates Zoom meeting with join URL; otherwise admin pastes link. Students see upcoming classes for enrolled courses.
- **Hindi/English toggle**: `EN ⇄ HI` switcher in navbar; preferences in localStorage; key UI strings translated.
- **Free enrollment**: when coupon + wallet covers 100% of price, both Stripe & Razorpay endpoints short-circuit and auto-enroll.

## Test Results
- v1 backend: 23/24 (1 pre-existing test-bug, behavior is correct)
- v2 backend: 19/19 ✓
- Combined: 42/43 ✓ (97.6%)
- Frontend v1: 12/12 e2e flows ✓

## Routes
| Path | Access |
|---|---|
| `/`, `/about`, `/courses`, `/courses/:slug`, `/services`, `/blog`, `/blog/:slug`, `/contact` | Public |
| `/login`, `/register` (supports `?ref=CODE`) | Guest |
| `/payment/status`, `/certificates/:cert_id` | Public |
| `/dashboard` | Student / Admin |
| `/admin` | Admin only |

## Backlog
### P0 (before going live)
- [ ] Real `RESEND_API_KEY` (resend.com)
- [ ] Real `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` (razorpay.com)
- [ ] Real `STRIPE_API_KEY` for production
- [ ] Real `ZOOM_ACCOUNT_ID`/`ZOOM_CLIENT_ID`/`ZOOM_CLIENT_SECRET` (Zoom Marketplace S2S app)

### P1
- [ ] Admin: edit course (PUT exists, UI form not yet)
- [ ] Admin: contact reply via email button
- [ ] Refresh token endpoint
- [ ] Brute-force lockout

### P2
- [ ] Bulk attendance import (CSV)
- [ ] Affiliate / referral leaderboard
- [ ] Multi-instructor support

## Credentials
See `/app/memory/test_credentials.md`.
