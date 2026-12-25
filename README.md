# Unstable SMP — Alternate History Grand Strategy

A lore-aware, single-player grand-strategy sandbox beginning at the Exploit Arc opening. Canonical source material and each player's alternate timeline are deliberately separated.

## Status
Foundation scaffold v0.1.0. This repository contains the initial frontend and deterministic simulation prototype. Supabase and Render are not configured.

## Requirements
- Node.js 20.19+ or 22.12+
- npm 10+

## Run locally
```bash
npm install
npm run dev
```

## Validate
```bash
npm test
npm run build
```

## Architecture principles
- Canonical lore is immutable source data with provenance and confidence labels.
- Simulation state belongs to a save and may diverge from canon.
- The simulation engine is deterministic for a given seed and sequence of player orders.
- AI may interpret intent and draft proposals; validated game rules alone mutate state.
- Conflict is represented abstractly through readiness, supply, stability and territorial control, not real-world weapon or tactical instructions.

See `docs/ARCHITECTURE.md` and `docs/LORE_RESEARCH.md`.
