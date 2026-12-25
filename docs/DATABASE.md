# Database schema

The initial migration is `supabase/migrations/0001_initial_schema.sql`.

## Data boundaries
- Canon tables (`lore_sources`, `canon_facts`, and canonical entity registries) are read-only to authenticated clients.
- Save-scoped tables hold alternate-history state. Every save-scoped row is protected by RLS through `owns_save(save_id)`.
- `world_snapshots` store versioned JSON state and a deterministic hash.
- `game_events` and `player_orders` preserve the event and command history.
- Item inventory records distinguish `goods` from `currency`. Commodity goods use fluctuating market quotes; currency uses fixed face denominations.
- `item_catalog` is the canonical list of priced game items. A save cannot store an item that has not been registered.

## Important implementation notes
- The migration is prepared but has **not** been applied: no Supabase project exists in the connected account yet.
- Canonical records must be populated from researched sources before being presented as verified.
- Save creation uses the `create_save_with_snapshot` RPC so the save and its initial campaign snapshot are written atomically.
- Tick advancement uses `advance_save_with_snapshot`, locks the save row, rejects stale tick requests and atomically writes the new campaign snapshot and event records.
- The API must validate all orders and ownership before writing any state changes.
- Use transactions for order execution, event append, inventory updates and snapshot creation.
- Never let the AI provider write directly to these tables.
