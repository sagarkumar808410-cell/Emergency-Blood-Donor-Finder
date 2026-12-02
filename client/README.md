# BloodBridge — Emergency Blood Donor Finder (Frontend)

Responsive React web app for the HS09 hackathon MVP. Built per the PRD/TRD/UI-UX docs in the parent folder.

## Stack

- React 19 + Vite
- Tailwind CSS (design tokens from the UI/UX doc: `#DC2626` primary, healthcare navy/white)
- React Router v7
- Leaflet + OpenStreetMap (approximate donor markers only)

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build
npm run lint     # oxlint
```

## Demo accounts (any password)

| Role       | Email                     |
| ---------- | ------------------------- |
| Donor      | donor@bloodbridge.demo       |
| Requester  | requester@bloodbridge.demo   |
| Admin      | admin@bloodbridge.demo       |

New donors can self-register at `/donate`.

## Notes

- **Mock backend**: `src/store/StoreContext.jsx` simulates the TRD API (auth, donors, requests, matching, consent) with localStorage persistence. Swap for the real Express/Firebase API later — the matching logic (compatibility filter → availability → Haversine distance → score = distance×0.6 + availability×0.4) mirrors `TRD` §3.
- **Privacy**: donor phone/email and exact coordinates are never sent to requester views; map positions use a stable ~1 km jitter and contact details appear only after explicit, time-limited donor consent.
- All data is simulated demo data — no real patient/donor information.
