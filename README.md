# 🏥 Locum MVP: Healthcare Staffing Marketplace

![Next.js](https://img.shields.io/badge/Next.js-16.4-black?style=flat-square&logo=next.js)
![Prisma](https://img.shields.io/badge/Prisma-8.0_RC-2D3748?style=flat-square&logo=prisma)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=flat-square&logo=supabase)
![Vercel](https://img.shields.io/badge/Deployed-Vercel-black?style=flat-square&logo=vercel)

**Live Demo:** [https://locum-mvp-3clr.vercel.app](https://locum-mvp-3clr.vercel.app)

## 🌍 The Vision
South Africa is facing a dual crisis in healthcare: high unemployment rates among qualified healthcare graduates and medical practices struggling to find reliable locum (temporary) staff. 

**Locum MVP** was built to bridge this gap. It is a premium, three-sided marketplace that connects verified healthcare professionals (OTs, Physios, Nurses, Doctors, etc) directly with practices needing cover, completely cutting out the traditional agency fees.

## 🚀 The Journey (Self-Taught & Shipped)
I am a self-taught developer with a background in Biomedicine and Information Systems. I built this entire platform from scratch over multi-hour sprints (and many subsequent debugging sessions). 

This isn't a tutorial project. Building a production-ready app with **Next.js 16** and the **Prisma 8 Release Candidate** meant facing bleeding-edge bugs head-on—from IPv6 database routing issues to strict TypeScript production build constraints. Every bug was a masterclass in full-stack architecture.

## ✨ Current Features
*   **🔐 Role-Based Authentication:** Secure, middleware-protected routing that separates Admins, Professionals and Practices using Supabase Auth.
*   **📄 Real Cloud File Uploads:** Professionals can securely upload PDF/Image copies of their HPCSA/SANC certificates directly to Supabase Storage.
*   **📍 Smart GPS Radius Matching:** Practices only see professionals whose travel radius overlaps with the practice's location, preventing cross-country mismatches.
*   **📅 Availability Calendar:** Professionals have complete control over their schedules, setting specific dates and AM/PM/FULL_DAY slots.
*   **⚡ Automated Email Notifications:** Powered by Resend, notifying professionals instantly when they get a booking request and practices when it's accepted.
*   **🔍 Search & Filtering:** Fast filtering by profession and city.
*   **🛡️ Admin Verification:** A strict admin dashboard to manually review certificates and verify professionals before they appear in the public directory.

## 🛠️ Tech Stack
*   **Frontend/Backend:** Next.js (App Router, Server Actions, TypeScript)
*   **Styling:** Tailwind CSS
*   **Database & ORM:** Supabase (PostgreSQL) + Prisma 8
*   **Authentication:** Supabase Auth
*   **Storage:** Supabase Storage
*   **Emailing:** Resend
*   **Geocoding:** OpenStreetMap Nominatim API
*   **Deployment:** Vercel

## 🗺️ The Roadmap (What's Next)
I am actively building the next phase of features to make this fully production-ready for the South African market:

- [ ] **Profile Pictures:** Allow professionals to upload headshots to build trust.
- [ ] **CI/CD Pipeline:** Implement GitHub Actions for automated testing and linting before deployment.
- [ ] **Legal & POPIA Compliance:** Integrate Terms of Service, Privacy Policies, and strict data-retention compliance (crucial for health data).
- [ ] **Advanced Authentication:** Implement Magic Links / OTP (One-Time Passwords) for frictionless mobile logins.
- [ ] **Custom Email Domain:** Migrate from `onboarding@resend.dev` to `no-reply@locummvp.co.za`.
- [ ] **In-App Payments:** Integrate Yoco or Stripe to handle booking deposits and platform fees.
- [ ] **In-App Messaging:** Allow practices and professionals to chat directly within the dashboard.

## 💻 Running Locally

If you'd like to spin this up on your machine:

1. Clone the repo: `git clone https://github.com/Maziya2000/locum-mvp.git`
2. Install dependencies: `npm install`
3. Set up your `.env` variables:
   ```env
   DATABASE_URL="your-supabase-pooler-url"
   NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
   SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role"
   RESEND_API_KEY="your-resend-key"