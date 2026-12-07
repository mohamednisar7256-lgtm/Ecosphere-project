# EcoSphere — Frontend (React + TypeScript)

A full front-end for a sustainability/carbon-footprint project: 9 routed pages, role-based
login (member / admin with approval), CRUD content management, an audit log, and a working
carbon footprint calculator. All data persists in the browser via `localStorage` (no backend
required to run it).

## Getting started

```bash
npm install
npm run dev
```

Then open the printed local URL (usually `http://localhost:5173`).

To build for production:
```bash
npm run build
npm run preview
```

## Folder structure

```
src/
  main.tsx                 # App entry, wraps providers + router
  App.tsx                  # Route definitions
  index.css                # Global theme (colors, gradients, animations)
  context/
    AuthContext.tsx         # Signup / login / admin approval logic
    DataContext.tsx          # CRUD initiatives, audit log, carbon records
  components/
    Navbar.tsx / .css
    Footer.tsx / .css
    Logo.tsx                 # Custom leaf logo (SVG)
    CursorTrail.tsx / .css    # Animated cursor "leaf trail"
    Modal.tsx                 # Popup used for "Message sent!" confirmations
    ProtectedRoute.tsx         # Route guard for login / admin-only pages
    CarbonCalculator.tsx / .css
  pages/
    Home.tsx / .css           # 8 sections incl. CRUD initiatives form
    About.tsx / .css          # 5 sections
    Team.tsx / .css           # 5 sections + FAQ in footer
    Features.tsx / .css       # 5 sections + Terms & Conditions in footer
    Technology.tsx / .css     # 5 sections
    Contact.tsx / .css        # 5 sections + validated contact form
    Login.tsx / Signup.tsx / Auth.css
    Dashboard.tsx / .css      # 5 sections, image gallery, carbon calculator
    AdminPanel.tsx / .css     # Admin-only: approvals, users, audit log
```

## How accounts & roles work

- **Sign up** as a Member or as an Admin (unlimited accounts of either type can be created).
- Member accounts are approved instantly and can **log in and read** community content
  (initiatives, dashboard), but **cannot create/edit/delete** anything.
- Admin accounts require **approval from an existing admin** before they can log in. Until
  approved, login will show "awaiting approval."
- A seed admin account exists so you always have a way in:
  - **Email:** `admin@ecosphere.com`
  - **Password:** `Admin@123`
- Approved admins can open the **Admin Panel** (`/admin`) from the Dashboard, where they can
  approve/reject pending admins, remove accounts, and see a live log of every create/update/
  delete made on the Home page's initiatives.
- Regular members and guests cannot reach `/admin` — the route redirects them away.

## Carbon footprint calculator

Located on the Dashboard, it takes weekly car travel (km), monthly electricity usage (kWh),
diet type, and weekly waste (kg), applies standard emission factors, and outputs an estimated
yearly footprint in tons of CO₂ with a category (Low/Moderate/High) and a breakdown by source.
Each calculation is saved to the signed-in user's history.

## Notes

- All persistence uses the browser's `localStorage`, so data is per-browser and resets if you
  clear site data. Swap the Context implementations for real API calls to connect a backend.
- Colors, gradients and the logo are original/custom (no third-party assets).
