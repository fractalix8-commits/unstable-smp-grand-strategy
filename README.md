# Unstable SMP — Alternate History Grand Strategy

A lore-aware grand-strategy sandbox beginning at the Exploit Arc opening. Canonical source material and each player's alternate timeline are deliberately separated.

## Current implementation status

- React/TypeScript/Vite frontend with the first Exploit Arc campaign screen.
- Deterministic day advancement, signed public sentiment and universal item market.
- Provisional opening character roster (Spoke, JamatoP, Wemmbu) with source-confidence labels; no unverified starting faction is fabricated.
- Autonomous political decision primitives, pending alliance proposals, player accept/reject controls and faction creation validation.
- Data-driven universal item catalog with TP market valuation, fixed currency denominations, deterministic repricing and tested goods-for-currency trades with exact change.
- Initial Supabase schema with save-scoped RLS, canonical lore tables, snapshots, events, orders, character/faction state, territory control and item markets.
- Authenticated REST API routes for health, save listing/creation/loading and pending player orders.
- Supabase and Render are **not configured or deployed**. The SQL migration is prepared but not applied.
- The item catalog is a starter set, not yet an exhaustive registry of every vanilla Minecraft item.

## Requirements

- Node.js 22+
- npm 10+

## Run the frontend

```bash
npm install
npm run dev
```

## Run the API

Copy `.env.example` to `.env`, set the Supabase project URL and public anon key, then run:

```bash
npm run api:dev
```

The API listens on port 4000 by default. It uses the caller's Supabase access token and the public anon key so database row-level security remains active. Never put a service-role key in the browser or commit credentials.

Available routes:
- `GET /health`
- `GET /api/saves`
- `POST /api/saves`
- `GET /api/saves/:id`
- `POST /api/saves/:id/advance` (advances the deterministic campaign and atomically saves the new snapshot and event records)
- `POST /api/saves/:id/orders` (records a pending order; does not execute it yet)

## Validate

```bash
npm test
npm run build
```

## Database setup

The migration is in `supabase/migrations/0001_initial_schema.sql`. It must be applied to an approved Supabase project before persistence routes can work. See `docs/DATABASE.md`.

## Architecture principles

- Canonical lore is immutable source data with provenance and confidence labels.
- Simulation state belongs to a save and may diverge from canon.
- The simulation engine is deterministic for a given seed and sequence of player orders.
- TP is the actual money unit. Coal is a 1 TP coin and diamond is a 100 TP note; commodity market quotes are separate from those fixed face values.
- Every registered item has a market value in TP. Unknown items are rejected until priced and registered.
- AI may interpret intent and draft proposals; validated game rules alone mutate state.
- Conflict is represented abstractly through readiness, supply, stability and territorial control, not real-world weapon or tactical instructions.

See `docs/ARCHITECTURE.md`, `docs/DATABASE.md` and `docs/LORE_RESEARCH.md`.
