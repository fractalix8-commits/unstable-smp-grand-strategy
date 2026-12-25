# Unstable SMP — Alternate History Grand Strategy

A lore-aware, single-player grand-strategy sandbox beginning at the Exploit Arc opening. Canonical source material and each player's alternate timeline are deliberately separated.

## Status
Foundation scaffold v0.1.0, in active development. The repository currently contains a React/Vite frontend, a deterministic simulation foundation and source-linked lore records. Supabase and Render infrastructure are not configured.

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
- Canonical lore is immutable source data with provenance, confidence and spoiler disclosure rules.
- Simulation state belongs to a save and may diverge from canon.
- The simulation engine is deterministic for a given seed and sequence of player orders.
- AI may interpret intent and draft proposals; validated game rules alone mutate state.
- Trade Points are the spendable money unit; item values fluctuate separately from fixed physical currency denominations.
- Conflict is represented abstractly through readiness, supply, stability and territorial control, not real-world weapon or tactical instructions.

## Project documentation
- `docs/ARCHITECTURE.md`
- `docs/LORE_RESEARCH.md`
- `docs/DEVELOPMENT_PLAN.md`
