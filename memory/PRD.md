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

## Features Implemented (v1)
1. **Home** — time-aware greeting, search bar, category chips (All / Family Packages / Weekend Getaways / Honeymoon / Adventure), Recommended carousel, Trending carousel, "Verified Local Agents" trust banner.
2. **Explore Places** — photo-forward card stack of places shared by travelers/agents with like (POST) + comment counts.
3. **Nearby Agents** — decorative map preview, language/category filter chips, agent cards (rating, distance, specialty, languages), Connect → bottom sheet with bio, Call & Message actions.
4. **My Bookings** — Upcoming (Confirmed + Pending) and Past Trips sections, status pills, prices, dates, travelers count. Empty state with CTA.
5. **Profile** — gradient header card with stats (Trips/Reviews/Saved), verified-traveler badge, menu list, logout.
6. **Destination Detail** — full hero, duration/category/trust meta cards, long description, highlights, sticky Book Now footer.
7. **Booking Flow** — 3-step stepper (Dates → Travelers ± → Confirm) → "Booking Sent!" success → deep-link to Bookings tab.

## API Endpoints
- `GET /api/destinations?category=&trending=&recommended=` — list destinations
- `GET /api/destinations/{id}` — single destination
- `GET /api/agents?category=&language=` — list agents
- `GET /api/places` — explore places
- `POST /api/places/{id}/like` — increment likes
- `GET /api/bookings` — list bookings
- `POST /api/bookings` — create booking (computes total_price = price × travelers, status="Pending")

## Seed Data
- **10 destinations**: Kerala Backwaters, Munnar Tea Trails, Meghalaya Living Roots, Hampi, Nagaland Hornbill Festival, Majuli, Madurai, Tawang, Goa, Coorg
- **6 agents**: Rajesh Kumar, Priya Sharma, Mohammed Ali, Lalrinawmi Hmar, Anjali Menon, Tenzing Norbu
- **5 explore places** + **3 sample bookings** (Confirmed, Pending, Completed)

## Test Coverage
- Backend: 15/15 pytest tests pass (filters, single fetch, like increment, booking creation, _id exclusion)
- Frontend: all 5 tabs, destination detail, full booking flow, agent bottom sheet — all verified
