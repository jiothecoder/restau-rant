# Restau-RANT

A design-first restaurant review web app.

## Stack
- React 18 + Vite
- React Router v6
- Vanilla CSS with custom properties
- Supabase (planned)
- Stripe (planned)

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## Project Structure

```
src/
├── assets/          # fonts, icons, images
├── components/
│   ├── ui/          # buttons, cards, inputs, badges
│   └── layout/      # navbar, footer, page wrappers
├── features/        # self-contained feature modules
│   ├── auth/
│   ├── reviews/
│   ├── restaurants/
│   ├── profile/
│   └── dashboard/
├── pages/           # route-level components
├── hooks/           # custom React hooks
├── context/         # global state
├── services/        # API / Supabase client
├── styles/          # tokens, reset, global CSS
├── data/            # mock data (replace with Supabase)
└── utils/
```

## Design Tokens

All design decisions live in `src/styles/tokens.css` as CSS custom properties.
Accent color: `#e8ff47` | Fonts: Syne (display), Inter (body), JetBrains Mono (data)
