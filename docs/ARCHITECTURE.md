# Architecture

## Bounded contexts
1. **Canon registry** — source records, facts, episode ranges, confidence, disputes, first-appearance gates. Read-only to simulation.
2. **Simulation save** — branch-specific state, orders, decisions, events and snapshots. Never writes back to canon.
3. **Rules engine** — deterministic transitions with seeded randomness and invariant checks.
4. **Presentation** — React UI; commands become typed orders.
5. **Persistence (planned)** — Supabase Postgres with owner-scoped row-level security. Not configured yet.
6. **AI adapter (planned)** — intent parser / narrative proposal interface. AI cannot directly mutate state.

## First vertical slice
- Load a new save at the opening of the Exploit Arc.
- Display only facts knowable at that point.
- Advance a deterministic day/tick.
- Append an event to the save's event log.
- Preserve the save seed and event sequence for replay.

## Planned database boundaries
`lore_sources`, `canon_facts`, `saves`, `world_snapshots`, `characters`, `character_states`, `factions`, `faction_memberships`, `relationships`, `territories`, `territory_control`, `resources`, `diplomacy_treaties`, `orders`, `events`, `decisions`.

## Invariants
- A simulation event must reference a save.
- Canonical facts are not mutated by a simulation.
- Hidden facts are not exposed before their disclosure condition.
- Same seed + same ordered inputs = same state fingerprint.
- Invalid orders do not partially mutate state.
