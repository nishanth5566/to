# CreadX — Tourism Mobile App (PRD)

## Overview
CreadX is a React Native (Expo) mobile app that connects Indian travelers with verified local agents for slow, authentic journeys across **South India** and the **North East**. Inspired by creadx.lovable.app/home but reimagined with raw, earthy cultural vibes — terracotta, forest green, turmeric gold, ivory backgrounds, and serif typography.

## Tech Stack
- **Frontend:** Expo SDK 54 (React Native), expo-router (file-based routing), TypeScript
- **Backend:** FastAPI + Motor (async MongoDB)
- **Database:** MongoDB (seeded on startup)
- **Auth:** None (open MVP)
- **Payments:** Mock booking flow (no payment integration)

## Color & Typography System
- Primary: `#A85A43` (terracotta), Secondary: `#1E3F33` (forest), Accent: `#DAA520` (turmeric)
- Background: `#FAF8F5` ivory, Surface: `#FFFFFF`
- Headings: system serif (Georgia / Android serif), Body: system sans
- Status pills: Confirmed (forest), Pending (turmeric), Completed (muted gold)

## Features Implemented

### v1 (initial)
1. **Home** — time-aware greeting, search bar, category chips (All / Family Packages / Weekend Getaways / Honeymoon / Adventure), Recommended carousel, Trending carousel, "Verified Local Agents" trust banner.
2. **Explore Places** — photo-forward card stack of places shared by travelers/agents with like (POST) + comment counts.
3. **Nearby Agents** — decorative map preview, language/category filter chips, agent cards (rating, distance, specialty, languages), Connect → bottom sheet with bio, Call & Message actions.
4. **My Bookings** — Upcoming (Confirmed + Pending) and Past Trips sections, status pills, prices, dates, travelers count. Empty state with CTA.
5. **Profile** — gradient header card with stats (Trips/Reviews/Saved), verified-traveler badge, menu list, logout.
6. **Destination Detail** — full hero, duration/category/trust meta cards, long description, highlights, sticky Book Now footer.
7. **Booking Flow** — 3-step stepper (Dates → Travelers ± → Confirm) → "Booking Sent!" success → deep-link to Bookings tab.

### v2 (latest)
8. **Reviews & Ratings** — `POST /api/reviews` + `GET /api/destinations/{id}/reviews`; "Write a review" button on **Completed** bookings opens star-picker bottom sheet; reviews list shows on destination detail with avg-rating pill; duplicate-review prevented; booking marked `reviewed: true` after submission.
9. **Real Date Picker** — custom month-grid calendar bottom sheet in booking step 1 (range selection, prev/next month nav, disabled past dates).
10. **Image Gallery** — paged horizontal carousel on destination detail with animated pagination dots; backend startup migration auto-populates 3-4 images per destination.
11. **Saved / Wishlist** — heart toggle on Home recommended cards + destination detail header; persisted via AsyncStorage (`@/src/utils/storage`); dedicated `/saved` screen accessible from Profile menu with empty state.
12. **Explore Filters** — three rows of chips (Region: All / South India / North East · Vibe: family/honeymoon/adventure/getaways · Price: Budget / Mid / Premium) with "Clear filters (N)" reset button. Places seeded with region/vibe/price_band tags.

## API Endpoints
- `GET /api/destinations?category=&trending=&recommended=` — list destinations
- `GET /api/destinations/{id}` — single destination (with multi-image gallery)
- `GET /api/destinations/{id}/reviews` — reviews for a destination
- `POST /api/reviews` — create review (validates rating 1-5, booking existence, duplicate)
- `GET /api/agents?category=&language=` — list agents
- `GET /api/places` — explore places (now with region/vibe/price_band)
- `POST /api/places/{id}/like` — increment likes
- `GET /api/bookings` — list bookings (now includes `reviewed` flag)
- `POST /api/bookings` — create booking

## Test Coverage
- Backend: 25/25 pytest tests pass (15 v1 + 10 v2: reviews CRUD validation, image migration, places filter fields)
- Frontend: all v1 + v2 flows verified by testing agent — heart save persistence, calendar picker, image carousel, filters, review submission, saved screen.
