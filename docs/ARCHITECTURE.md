# Architecture

## Bounded contexts
1. **Canon registry** — source records, facts, episode ranges, confidence, disputes, first-appearance gates. Read-only to simulation.
2. **Simulation save** — branch-specific state, orders, decisions, events and snapshots. Never writes back to canon.
3. **Rules engine** — deterministic transitions with seeded randomness and invariant checks.
4. **Presentation** — React UI; commands become typed orders.
5. **Persistence (planned)** — Supabase Postgres with owner-scoped row-level security. Not configured yet.
6. **AI adapter (planned)** — intent parser / narrative proposal interface. AI cannot directly mutate state.

## Economy model
- The treasury is an inventory of Minecraft mineral resources, not a generic credits balance.
- Initial resource categories: coal, copper, iron, gold, lapis lazuli, redstone, diamond, emerald and ancient debris.
- Market quotes are expressed as indicative trade points per item. These points are a valuation unit, not money stored in the treasury.
- Each daily tick updates market quotes deterministically from the save seed and previous quote. The opening example has diamonds quoted at 34 points, then 28 after the first market update.
- Resource quantities and market quotes are separate: price movement does not create or destroy inventory.
- Future trade orders will explicitly exchange resources; market valuation alone never silently changes holdings.

## Public sentiment
- Public trust is an internal signed sentiment index.
- Negative sentiment is hostile; increasingly negative bands represent deeper hostility and revolt risk.
- Zero is neutral; positive sentiment represents normal-to-supportive public opinion.
- The interface uses qualitative labels and a centered sentiment indicator rather than exposing numeric bounds.

## First vertical slice
- Load a new save at the opening of the Exploit Arc.
- Display only facts knowable at that point.
- Advance a deterministic day/tick.
- Append an event to the save's event log.
- Preserve the save seed and event sequence for replay.
- Show a mineral inventory and fluctuating daily market quotes.

## Planned database boundaries
`lore_sources`, `canon_facts`, `saves`, `world_snapshots`, `characters`, `character_states`, `factions`, `faction_memberships`, `relationships`, `territories`, `territory_control`, `resources`, `diplomacy_treaties`, `orders`, `events`, `market_quotes`.

## Invariants
- A simulation event must reference a save.
- Canonical facts are not mutated by a simulation.
- Hidden facts are not exposed before their disclosure condition.
- Same seed + same ordered inputs = same state fingerprint.
- Invalid orders do not partially mutate state.
- Mineral market movements do not change resource inventory.
- Public trust remains a signed sentiment value; the UI presents descriptive bands.
