# Development plan and integration audit

Snapshot: 2026-12-25. This plan records observed integration state; it does not claim that unimplemented systems are complete.

## Integration audit

| Integration | Observed state | Decision |
|---|---|---|
| GitHub | Connected to `fractalix8-commits/unstable-smp-grand-strategy`; read/write access | Continue in short-lived branches and validate through pull-request CI |
| GitHub Actions | Main commit `8ee514c` completed CI run #27 successfully; newer main commit `7c03259` has run #39 in progress at this snapshot | Keep CI green on every implementation branch; re-check the latest run before merge |
| Supabase | Connector responds; no projects are visible to the connected account. Migration and API code are prepared, but not connected to a live project | Do not create a project or apply the migration until the owner approves the target and any cost |
| Render | Workspace is visible; no projects, services or Postgres instances were found | No service or paid infrastructure created |
| Figma | Connected account is visible, but its team seat is View | Inspect only; request an Editor seat before attempting design writes |
| Canva | Connected; no existing design matching "Unstable SMP" was found | Create visual assets only after the visual direction and required access are ready |
| ApkCreator | Integration is available, but packaging requires a reachable hosted website URL | Defer APK generation until the web build is deployed and tested |
| McCoding | No McCoding-specific tool namespace is exposed in this session | Do not claim it was used; GitHub and the available code tools are the active implementation path |

## Current implementation status

### Implemented foundations
- React/TypeScript/Vite campaign screen.
- Deterministic day advancement, seeded market repricing and initial simulation tests.
- Starter item catalogue with TP commodity quotes and fixed physical currency denominations.
- Supabase SQL migration covering canonical records, saves, snapshots, characters, factions, relationships, territory control, item inventories, market quotes, orders and events.
- Node.js API with authenticated routes for health, save listing, save creation, save loading and recording pending orders.
- Save creation calls a database RPC to create save metadata and the initial snapshot atomically.
- The orders route checks the current save tick and rejects obviously stale orders.
- GitHub Actions workflow for `npm test` and `npm run build`.

### Not yet implemented or connected
- The starter item catalogue is not exhaustive.
- Supabase migration has not been applied and no live Supabase project is connected.
- Render has no service; there is no deployed API or website.
- The frontend still uses local in-memory state and is not connected to authentication or save persistence.
- Pending player orders are stored but not executed by a simulation worker; the stale-tick check and insert are not yet a single transactional operation.
- There is no autonomous character/faction engine yet.
- There is no interactive world map or complete grand-strategy screen suite.
- There is no provider-neutral AI adapter or natural-language command execution.
- There is no Android APK build because there is no deployed web URL.

## CI findings

A previous CI run failed because the net-worth test expected 305 TP when the implemented accounting rules correctly produced 233 TP: one diamond held as a good was valued at its 28 TP market quote, while the currency purse retained 205 TP of fixed denomination value. The later test expectation was corrected to 233 TP. Main commit `8ee514c` then passed both `npm test` and `npm run build` in CI run #27. CI run #39 for main commit `7c03259` was still running at the time of this snapshot.

## Product invariants

1. The campaign begins at the opening of the Exploit Arc.
2. Canon is immutable and source-linked; simulation state is save-specific and may diverge.
3. Facts have evidence class, confidence, episode scope and spoiler disclosure rules.
4. Characters and factions act autonomously through deterministic rules and seeded randomness.
5. AI may parse intent, suggest decisions and generate narrative; it cannot directly mutate state.
6. All economy transactions are validated. Trade Points are the spendable money unit; item market values are separate from fixed physical currency denominations.
7. Every registered item must have a market value before it can enter the economy.
8. Map precision must match evidence: use schematic nodes until coordinates/borders are supported.
9. Conflict resolution stays at abstract strategic level: readiness, supply, cohesion, diplomacy and territorial control.
10. Saves must be replayable from seed and ordered inputs and later persist to an authenticated database.

## Delivery phases

### Phase 0 — Audit and product contracts
- [x] Locate the existing repository and inspect its scaffold.
- [x] Confirm GitHub, Supabase and Render integration state.
- [x] Identify the existing CI workflow and inspect current CI.
- [x] Record the Trade Points and item-value economy contract.
- [x] Audit the prepared API and database migration without applying them.

### Phase 1 — Canon research foundation
- [x] Correct the source distinction between creator-led Unstable Universe material and public-server information.
- [x] Add source URLs, confidence and spoiler-gated records to the opening lore dataset.
- [x] Add tests for source provenance and E011 disclosure gating.
- [ ] Review E001–E003 creator POVs.
- [ ] Verify E004 and E011 against creator sources.
- [ ] Expand source-linked character, faction, event and location records.
- [ ] Reconcile conflicting community indexes.

### Phase 2 — Domain model and deterministic engine
- [ ] Model characters, goals, knowledge, memories and time-bounded relationships.
- [ ] Model factions, membership, leadership, stability and diplomatic relations.
- [ ] Model territories as sourced map nodes with control history.
- [ ] Implement conditional event rules, autonomous decisions and historical divergence.
- [ ] Implement validated economic transactions, production, consumption and trade.
- [ ] Implement abstract strategic conflict resolution and logistics.
- [ ] Add replay, invariant and property-based tests.

### Phase 3 — Persistence and accounts
- [ ] Review and test the SQL migration, especially RLS helper security and grants.
- [ ] Choose/confirm the Supabase project and cost.
- [ ] Apply migrations to the approved project.
- [ ] Implement authenticated frontend sessions and owner-scoped save access.
- [ ] Implement transactional order execution, event history and snapshot restore.
- [ ] Verify save isolation with multiple test accounts.

### Phase 4 — Playable frontend
- [ ] Replace the dashboard-only prototype with a responsive grand-strategy shell.
- [ ] Add a schematic interactive map and political, economic, diplomatic and historical overlays.
- [ ] Add character, faction, diplomacy, economy and event views.
- [ ] Add a typed order composer and a natural-language command review flow.
- [ ] Add pause, resume, speed and event notification controls.

### Phase 5 — AI adapter
- [ ] Define provider-neutral interfaces.
- [ ] Implement structured intent parsing and confidence/clarification handling.
- [ ] Convert proposals into typed orders.
- [ ] Validate costs, prerequisites, risks and consequences in deterministic game rules.
- [ ] Provide deterministic fallback behaviour when AI is unavailable.

### Phase 6 — Deployment and mobile
- [ ] Select an existing or approved Render service.
- [ ] Configure secrets only through provider environment settings.
- [ ] Deploy backend and frontend with health checks.
- [ ] Verify CORS, authentication, persistence and restart recovery.
- [ ] Package the stable hosted frontend with ApkCreator.

### Phase 7 — Quality and release
- [ ] Run unit, integration, replay, persistence and security tests.
- [ ] Test mobile layouts and Android WebView behaviour.
- [ ] Test long-running simulation stability and performance.
- [ ] Publish installation, backup and recovery documentation.
- [ ] Only then label a build playable/release-ready.

## First vertical-slice acceptance criteria

A first meaningful playable slice is complete only when:
- a new save starts at E001 with only eligible opening knowledge;
- source-linked characters and factions have meaningful state;
- the world advances independently of player input;
- autonomous decisions produce explainable events;
- player orders are checked and can fail with reasons/costs;
- the economy separates TP cash, fixed currency denominations and fluctuating item values;
- the map shows supported locations without invented geographic precision;
- the save can be closed and restored without losing its event history;
- automated tests cover deterministic replay, persistence and core invariants.

## Immediate next work

1. Merge the lore-source correction and provenance tests.
2. Review the migration's security helper before any database application.
3. Add API tests and implement transactional order execution.
4. Build the deterministic character/faction state model.
5. Connect Supabase and deploy only after explicit approval.
