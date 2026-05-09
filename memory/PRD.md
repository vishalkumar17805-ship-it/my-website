# Cyber Vishal Academy — PRD

## Original Problem Statement (verbatim)
> मेरी एक साइबर सिक्योरिटी कंपनी है जिसका नाम साइबर विशाल एकेडमी है। उसके लिए मुझे एक थ्रीडी एनिमेटेड वेबसाइट बनाकर दो। जिसमें डाटाबेस कनेक्शन सब कुछ होना चाहिए। बस मैं उसे उठाकर होस्ट कर सकूं।

## Vision
A production-ready, dark-cyberpunk cybersecurity academy website with full database integration, multi-role auth, course commerce (Stripe + Razorpay + Crypto), blog, contact, and admin/student dashboards.

## User Personas
1. **Visitor** – Browses landing, courses, blog, services. Submits contact form / WhatsApp inquiry.
2. **Student** – Registers, enrolls in paid courses, views attendance log + enrolled courses on dashboard.
3. **Admin (Cyber Vishal team)** – Manages courses, blog posts, students, attendance, contact submissions through control-room dashboard.

## Tech Stack
- **Frontend**: React 19 + React Router 7 + Tailwind + custom cyberpunk CSS + canvas matrix-rain
- **Backend**: FastAPI + Motor (async MongoDB) + JWT (cookie + bearer) + bcrypt
- **Payments**: emergentintegrations Stripe (cards + crypto), Razorpay (mock-mode without real keys)
- **Email**: Resend (mock fallback when key absent)
- **Fonts**: Orbitron, Rajdhani, JetBrains Mono

## Architecture
- All API routes under `/api`
- MongoDB collections: `users`, `courses`, `blog`, `contacts`, `enrollments`, `attendance`, `payment_transactions`
- UUID-string ids; `_id` always excluded from responses
- JWT cookies (`access_token`, `refresh_token`) + `Authorization: Bearer`

## Implemented (2026-02-03)
### Backend (✓)
- Auth: register/login/logout/me + admin seed (`admin@cybervishal.com` / `Admin@123`) + demo student (`student@cybervishal.com` / `Student@123`)
- Courses CRUD (admin write, public read) + 4 demo courses
- Blog CRUD (admin write, public read) + 2 demo posts
- Enrollments (auto-created on successful payment)
- Attendance (admin marks, student views own)
- Contact form (DB + email via Resend mock)
- Stripe checkout (INR card + USD card+crypto) with status polling and webhook
- Razorpay order + verify (mock auto-verify when keys absent; ready for real keys)
- Email (Resend) with safe mock fallback

### Frontend (✓)
- Hero with canvas matrix-rain animation, glitch text, scanlines, neon CTAs
- Landing (hero, stats, features, featured courses, CTA)
- About, Services, Courses (list + detail), Blog (list + detail), Contact
- Login, Register
- Student Dashboard (enrollments + attendance log + attendance %)
- Admin Dashboard (5 tabs: Courses, Blog, Students, Attendance, Messages)
- Floating WhatsApp button (+91 9241736863)
- Payment status polling page
- Sonner toasts

### Testing (✓)
- Backend: 23/24 pytest tests pass (1 test-bug irrelevant: backend correctly lowercases emails)
- Frontend: 100% of 12 e2e flows pass

## Backlog
### P0 (must have for client to host)
- [ ] User to add real `RESEND_API_KEY` (currently mocked) for email notifications
- [ ] User to add real `RAZORPAY_KEY_ID` + `RAZORPAY_KEY_SECRET` for INR live payments
- [ ] User to switch `STRIPE_API_KEY` from `sk_test_emergent` to live key for production charges

### P1 (nice to have)
- [ ] Admin: edit course (currently only create/delete; PUT endpoint exists, UI form not wired)
- [ ] Admin: contact reply via email button
- [ ] Student: course progress tracker / certificate generation
- [ ] Refresh token endpoint
- [ ] Brute-force lockout on login

### P2 (future)
- [ ] Live class scheduling + Zoom/Meet integration
- [ ] Bulk attendance import (CSV)
- [ ] Coupon codes for course discounts
- [ ] Affiliate / referral program
- [ ] Multi-language toggle (Hindi/English UI)

## Routes
| Path | Access |
|---|---|
| `/`, `/about`, `/courses`, `/courses/:slug`, `/services`, `/blog`, `/blog/:slug`, `/contact` | Public |
| `/login`, `/register` | Guest |
| `/payment/status` | Public (for redirects) |
| `/dashboard` | Student / Admin |
| `/admin` | Admin only |

## Credentials
See `/app/memory/test_credentials.md`.
