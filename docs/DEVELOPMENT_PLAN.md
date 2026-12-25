# Development plan and integration audit

Snapshot: 2026-12-25. This plan records observed integration state; it does not claim that unimplemented systems are complete.

## Integration audit

| Integration | Observed state | Decision |
|---|---|---|
| GitHub | Connected to `fractalix8-commits/unstable-smp-grand-strategy`; read/write access; default branch `main` | Continue in short-lived feature branches and validate through pull-request CI |
| GitHub Actions | Existing CI workflow runs `npm test` and `npm run build` on pushes to main and pull requests | Treat the workflow result, not a local assumption, as test evidence |
| Supabase | Connector responds, but no projects are visible to the connected account | Do not create a project or database until the owner chooses/approves the intended project and any cost |
| Render | Workspace is visible; no projects, services or Postgres instances were found | No service or paid infrastructure created |
| Figma | Connected account is visible, but its team seat is View | Inspect only; request an Editor seat before attempting design writes |
| Canva | Connected; no existing design matching "Unstable SMP" was found | Create visual assets only after the visual direction and required access are ready |
| ApkCreator | Integration is available, but packaging requires a reachable hosted website URL | Defer APK generation until the web build is deployed and tested |
| McCoding | No McCoding-specific tool namespace is exposed in this session | Do not claim it was used; GitHub and the available code tools are the active implementation path |

Two GitHub Actions runs for the recent main-branch economy commits were still in progress at the time of this audit. Their results must be checked before declaring that commit series green.

## Product invariants

1. The campaign begins at the opening of the Exploit Arc.
2. Canon is immutable and source-linked; simulation state is save-specific and may diverge.
3. Facts have evidence class, confidence, episode scope and spoiler disclosure rules.
4. Characters and factions act autonomously through deterministic rules and seeded randomness.
5. AI may parse intent, suggest decisions and generate narrative; it cannot directly mutate state.
6. All economy transactions are validated. Trade Points are the spendable money unit; item market values are separate from fixed physical currency denominations.
7. Every registered item must have a market value before it can enter the economy.
8. Map precision must match evidence: use schematic nodes until coordinates/borders are supported.
9. Conflict resolution stays at abstract strategic level: readiness, supply, cohesion, diplomacy and territorial control. Do not encode real-world tactical instructions.
10. Saves must be replayable from seed and ordered inputs and later persist to an authenticated database.

## Delivery phases

### Phase 0 — Audit and product contracts
- [x] Locate the existing repository and inspect its scaffold.
- [x] Confirm the available GitHub, Supabase and Render integration state.
- [x] Identify the existing CI workflow.
- [x] Record the Trade Points and item-value economy contract.
- [ ] Verify the in-progress main-branch CI runs.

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

### Phase 3 — Playable frontend
- [ ] Replace the dashboard-only prototype with a responsive grand-strategy shell.
- [ ] Add a schematic interactive map and political, economic, diplomatic, military and historical overlays.
- [ ] Add character, faction, diplomacy, economy and event views.
- [ ] Add a typed order composer and a natural-language command review flow.
- [ ] Add pause, resume, speed and event notification controls.

### Phase 4 — Persistence and accounts
- [ ] Choose/confirm the Supabase project and cost.
- [ ] Design normalized PostgreSQL tables and migrations.
- [ ] Enable Row Level Security and owner-scoped save access.
- [ ] Implement save creation, snapshots, event history and restore.
- [ ] Verify save isolation with multiple test accounts.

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
- at least several source-linked characters and factions have meaningful state;
- the world advances independently of player input;
- autonomous decisions produce explainable events;
- player orders are checked and can fail with reasons/costs;
- the economy separates TP cash, fixed currency denominations and fluctuating item values;
- the map shows supported locations without invented geographic precision;
- the save can be closed and restored without losing its event history;
- automated tests cover deterministic replay and core invariants.

## Immediate next work

1. Finish the lore source audit and E001–E011 opening data.
2. Expand the engine's domain model before adding more UI panels.
3. Add a testable autonomous-faction slice.
4. Establish Supabase only after explicit project/cost approval.
5. Deploy to Render only after the backend passes CI and a deployment target is approved.
