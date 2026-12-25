# Architecture

## Bounded contexts
1. **Canon registry** — source records, facts, episode ranges, confidence, disputes, first-appearance gates. Read-only to simulation.
2. **Simulation save** — branch-specific state, orders, decisions, events and snapshots. Never writes back to canon.
3. **Rules engine** — deterministic transitions with seeded randomness and invariant checks.
4. **Presentation** — React UI; commands become typed orders.
5. **Persistence foundation** — the initial Supabase migration, owner-scoped RLS policies and authenticated REST API routes are prepared. No Supabase project is configured, so no live persistence exists yet.
6. **AI adapter (planned)** — provider-neutral intent parser / narrative proposal interface. AI cannot directly mutate state.

## Current API boundary
The Node.js API uses the caller's Supabase access token with the public anon key so database RLS remains active. It does not use a service-role key.

Implemented route surface:
- `GET /health`
- `GET /api/saves`
- `POST /api/saves` — calls `create_save_with_snapshot` so save metadata and the initial world snapshot are created atomically.
- `GET /api/saves/:id`
- `POST /api/saves/:id/orders` — rejects an order whose requested tick is stale, then records a pending order. A simulation worker does not yet execute it.

The API and migration are scaffolding until a Supabase project is explicitly selected, configured and tested. The order pre-check and insert are separate requests; the final order-processing path still needs transactional validation and execution. The frontend is not yet wired to authenticated persistence.

## Economy model
- Trade Points (TP) are the actual money unit, equivalent to euros or dollars.
- Currency is represented physically by designated item denominations: coal is 1 TP and diamond is 100 TP face value.
- Currency purse and commodity stock are separate accounting roles. The same Minecraft item ID can appear as spendable currency or as a tradable good; its denomination never changes when its commodity quote moves.
- Every registered item has a market value in TP per item. The starter catalogue is data-driven and intentionally expandable; it is not yet an exhaustive dump of every Minecraft item.
- Goods are valued at current market quotes; currency is valued at fixed face denomination. Net worth is the sum of those two values.
- Market quotes fluctuate deterministically by seed and tick. A diamond commodity quote can move from 34 TP to 28 TP while a diamond held as a currency note remains worth 100 TP.
- Price movement never changes inventory quantities. Purchases, sales, taxes and production must explicitly mutate inventories through validated transactions.
- Unknown item IDs are rejected until added to the catalog with a market value, preventing unpriced items from entering the economy.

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
`lore_sources`, `canon_facts`, `saves`, `world_snapshots`, `characters`, `character_states`, `factions`, `faction_states`, `faction_memberships`, `relationships`, `territories`, `territory_control`, `item_catalog`, `item_inventory`, `market_quotes`, `player_orders`, `game_events`.

## Invariants
- A simulation event must reference a save.
- Canonical facts are not mutated by a simulation.
- Hidden facts are not exposed before their disclosure condition.
- Same seed + same ordered inputs = same state fingerprint.
- Invalid orders do not partially mutate state.
- Market movements do not change inventory quantities.
- Public trust remains a signed sentiment value; the UI presents descriptive bands.
- Pending orders are not described as executed until a deterministic simulation worker validates and applies them.
