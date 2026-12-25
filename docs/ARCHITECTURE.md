# Architecture

## Bounded contexts
1. **Canon registry** — source records, facts, episode ranges, confidence, disputes, first-appearance gates. Read-only to simulation.
2. **Simulation save** — branch-specific state, orders, decisions, events and snapshots. Never writes back to canon.
3. **Rules engine** — deterministic transitions with seeded randomness and invariant checks.
4. **Presentation** — React UI; commands become typed orders.
5. **Persistence (planned)** — Supabase Postgres with owner-scoped row-level security. Not configured yet.
6. **AI adapter (planned)** — intent parser / narrative proposal interface. AI cannot directly mutate state.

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

## Autonomous actor foundation
- Opening roster currently contains Spoke, JamatoP and Wemmbu as community-reported references, with primary scene verification still pending.
- Canon evidence and simulated personality are separate. Actors start with a neutral provisional simulation baseline; this is not presented as canonical personality.
- Each actor makes a deterministic political/economic decision from traits and current world conditions.
- Current abstract actions: consolidate, seek alliance, expand influence, propose trade and wait.
- Alliance proposals remain pending until accepted or rejected; the engine does not force an outcome.
- The starting faction list is empty because a confirmed opening-episode organization has not yet been established in the current evidence set. Factions can be created from existing characters.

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
