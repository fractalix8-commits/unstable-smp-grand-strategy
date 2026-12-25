# Database schema

The initial migration is `supabase/migrations/0001_initial_schema.sql`.

## Data boundaries
- Canon tables (`lore_sources`, `canon_facts`, and canonical entity registries) are read-only to authenticated clients.
- Save-scoped tables hold alternate-history state. Every save-scoped row is protected by RLS through `owns_save(save_id)`.
- `world_snapshots` store versioned JSON state and a deterministic hash.
- `game_events` and `player_orders` preserve the event and command history.
- Item inventory records distinguish `goods` from `currency`. Commodity goods use fluctuating market quotes; currency uses fixed face denominations.
- `item_catalog` is the canonical list of priced game items. A save cannot store an item that has not been registered.

## API status
The Node.js API has authenticated routes for health, save listing, save creation, save loading and recording pending player orders. Save creation calls an RPC that atomically creates the save and its initial snapshot. The orders route rejects obviously stale world ticks, but pending orders are not executed yet; a transactional simulation worker is still required.

The API uses the caller's access token and the public anon key so row-level security remains active. A service-role key must never be placed in the frontend or exposed to the player.

## Important implementation notes
- The migration is prepared but has **not** been applied: no Supabase project exists in the connected account yet.
- Canonical records must be populated from researched sources before being presented as verified.
- The API must validate all orders and ownership before writing any state changes.
- Use transactions for order execution, event append, inventory updates and snapshot creation.
- Never let the AI provider write directly to these tables.
- Before applying the migration, review the `SECURITY DEFINER` save-ownership helper, its search path and function grants; validate the migration against a disposable test database first.
