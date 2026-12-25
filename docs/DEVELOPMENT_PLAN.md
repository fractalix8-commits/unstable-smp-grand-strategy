# Development plan and integration audit

Snapshot: 2026-12-25. This plan records observed integration state; it does not claim that unimplemented systems are complete.

## Integration audit

| Integration | Observed state | Decision |
|---|---|---|
| GitHub | Connected to `fractalix8-commits/unstable-smp-grand-strategy`; read/write access | Continue in short-lived branches and validate through pull-request CI |
| GitHub Actions | Main commit `18f50b4` has CI run #55 in progress; main run #52 for `378846f` completed successfully | Re-check the latest run before merging any branch |
| Supabase | Connector responds; no projects are visible to the connected account. Migration and API code are prepared, but not connected to a live project | Do not create a project or apply the migration until the owner approves the target and any cost |
| Render | Workspace is visible; no projects, services or Postgres instances were found | No service or paid infrastructure created |
| Figma | Connected account is visible, but its team seat is View | Inspect only; request an Editor seat before attempting design writes |
| Canva | Connected; no existing design matching "Unstable SMP" was found | Create visual assets only after the visual direction and required access are ready |
| ApkCreator | Integration is available, but packaging requires a reachable hosted website URL | Defer APK generation until the web build is deployed and tested |
| McCoding | No McCoding-specific tool namespace is exposed in this session | Do not claim it was used; GitHub and the available code tools are the active implementation path |

## Current implementation status

### Implemented foundations
- React/TypeScript/Vite campaign screen with day advancement, a world chronicle and an item market.
- Deterministic economy with a starter item catalogue, TP commodity values and fixed physical currency denominations.
- Opening world state with three provisional character references: Spoke, JamatoP and Wemmbu.
- Deterministic political/economic autonomy decisions based on provisional traits and current context.
- Initial world actions include consolidation, alliance-seeking, influence growth, trade intent and waiting. Some actions currently produce a decision/event only; not all have full economic or political effects.
- Pending alliance proposals with player accept/reject controls and relationship changes.
- Player-created factions, validated against characters that exist in the current save. No starting canon faction is invented without opening-episode evidence.
- Supabase SQL migration and authenticated Node.js API. Save creation uses an RPC to create the save and initial snapshot atomically; the API rejects obviously stale order ticks.
- GitHub Actions runs tests and the production build.

### Not yet implemented or connected
- The starter item catalogue is not exhaustive.
- Supabase migration has not been applied and no live Supabase project is connected.
- Render has no service; there is no deployed API or website.
- The frontend still uses local in-memory state and is not connected to authentication or persistent saves.
- Pending player orders are stored but not executed by a simulation worker; stale-tick checking and order insertion are not yet one transactional operation.
- Only three opening character references exist. Personality values are neutral provisional simulation baselines, not researched canonical traits.
- The later Ashswag seed is recorded but not dynamically inserted into world state when its disclosure episode arrives.
- The lore panel is currently fixed to episode 1; dynamic episode-based disclosure is not wired to campaign time.
- The autonomy model is an initial deterministic rules system, not an AI model. Trade intent does not yet create a fully specified trade agreement or settle inventories.
- There is no interactive world map or complete grand-strategy screen suite.
- There is no provider-neutral AI adapter or natural-language command execution.
- There is no Android APK build because there is no deployed web URL.

## Lore integrity findings

- The previous canon record `universe.private-series` attributed a private/invite-only creator-series claim to the public-server FAQ. That source does not establish the claim. The corrected research register uses the creator's E001 video description for the staged-series statement and uses the FAQ only for public-server information.
- Opening character records previously referenced IDs that did not exist in the canon registry. This branch corrects the IDs and adds a test requiring every opening/future character seed to reference a real source record.
- E001 plot details and the E011 Ashswag report remain `COMMUNITY_REPORT` until checked against creator videos. They are not promoted to verified canon.

## CI findings

A previous CI run failed because the net-worth test expected 305 TP when the implemented accounting rules correctly produced 233 TP: one diamond held as a good was valued at its 28 TP market quote, while the currency purse retained 205 TP of fixed denomination value. The later test expectation was corrected to 233 TP. Main commit `378846f` then passed CI run #52. Main commit `18f50b4` was still running CI run #55 at the time of this snapshot.

## Product invariants

1. The campaign begins at the opening of the Exploit Arc.
2. Canon is immutable and source-linked; simulation state is save-specific and may diverge.
3. Facts have evidence class, confidence, episode scope and spoiler disclosure rules.
4. Characters and factions act autonomously through deterministic rules and seeded randomness.
5. AI may parse intent, suggest decisions and generate narrative; it cannot directly mutate state.
6. All economy transactions are validated. Trade Points are the spendable money unit; item market values are separate from fixed physical currency denominations.
7. Every registered item must have a market value before it can enter the economy.
8. Map precision must match evidence: use schematic nodes until coordinates/borders are supported.
9. Political and territorial developments must emerge from validated simulation state, not from forced canon outcomes.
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
- [x] Add tests for source provenance, character source references and E011 disclosure gating.
- [ ] Review E001, E002 and E003 creator POVs.
- [ ] Verify E004 and E011 against creator sources.
- [ ] Expand source-linked character, faction, event and location records.
- [ ] Reconcile conflicting community indexes.

### Phase 2 — World simulation
- [x] Add a deterministic autonomy pass and initial diplomatic proposals.
- [x] Add player accept/reject decisions for pending diplomacy.
- [x] Add player-created faction validation.
- [ ] Expand the opening roster only when source evidence supports each character.
- [ ] Research personality, motivations, knowledge and relationships instead of using neutral baselines.
- [ ] Give every autonomous action a complete, validated consequence.
- [ ] Add dynamic episode disclosure and future-character introduction.
- [ ] Add faction membership, leadership and stability transitions with tests.

### Phase 3 — Persistence and accounts
- [ ] Review and test the SQL migration, especially RLS helper security and grants.
- [ ] Choose/confirm the Supabase project and cost.
- [ ] Apply migrations to the approved project.
- [ ] Implement authenticated frontend sessions and owner-scoped save access.
- [ ] Implement transactional order execution, event history and snapshot restore.
- [ ] Verify save isolation with multiple test accounts.

### Phase 4 — Playable frontend
- [ ] Add a schematic interactive map with evidence-backed locations.
- [ ] Add political, economic, diplomatic and historical views.
- [ ] Add character, faction and event profiles.
- [ ] Add a typed order composer and a natural-language command review flow.
- [ ] Add pause, resume, speed and event notification controls.
- [ ] Connect the UI to persistent saves rather than local component state.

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
- autonomous decisions produce explainable events with real consequences;
- player diplomatic orders are checked and can fail with reasons/costs;
- the economy separates TP cash, fixed currency denominations and fluctuating item values;
- the map shows supported locations without invented geographic precision;
- the save can be closed and restored without losing its event history;
- automated tests cover deterministic replay, persistence and core invariants.

## Immediate next work

1. Merge the lore-source correction and source-reference integrity tests.
2. Implement dynamic episode disclosure and future-character introduction.
3. Add a transactional worker for pending player orders and snapshots.
4. Expand researched character and faction behaviour.
5. Connect Supabase and deploy only after explicit approval.
