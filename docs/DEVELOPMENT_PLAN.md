# Development plan and integration audit

Snapshot: 2026-12-25. This plan records observed integration state; it does not claim that unimplemented systems are complete.

## Integration audit

| Integration | Observed state | Decision |
|---|---|---|
| GitHub | Connected to `fractalix8-commits/unstable-smp-grand-strategy`; read/write access | Continue in short-lived branches and validate through pull-request CI |
| GitHub Actions | Main commit `6099055` passed tests but failed the production build: TypeScript reports a nullable first-appearance comparison in `src/lore/registry.ts` | Fix the null narrowing and require both tests and build to pass |
| Supabase | Connector responds; no projects are visible to the connected account. Migration and API code are prepared, but not connected to a live project | Do not create a project or apply the migration until the owner approves the target and any cost |
| Render | Workspace is visible; no projects, services or Postgres instances were found | No service or paid infrastructure created |
| Figma | Connected account is visible, but its team seat is View | Inspect only; request an Editor seat before attempting design writes |
| Canva | Connected; no existing design matching "Unstable SMP" was found | Create visual assets only after the visual direction and required access are ready |
| ApkCreator | Integration is available, but packaging requires a reachable hosted website URL | Defer APK generation until the web build is deployed and tested |
| McCoding | No McCoding-specific tool namespace is exposed in this session | Do not claim it was used; GitHub and the available code tools are the active implementation path |

## Current implementation status

### Implemented foundations
- React/TypeScript/Vite campaign screen with local day advancement, a world chronicle, item market and player faction creation.
- Deterministic economy with a starter item catalogue, TP commodity values and fixed physical currency denominations.
- TP-backed goods trade transactions with value-conservation tests and validation of non-negative whole-number quantities.
- A combined `CampaignState` containing the economic simulation and autonomous world state.
- Deterministic political/economic autonomy decisions, initial diplomatic proposals and player accept/reject controls.
- Player-created factions, validated against characters that exist in the current save.
- Community-indexed lore registries: 57 character records and 18 faction records, with first-appearance episode values or UNKNOWN.
- Five provisional Episode 1 character references and a later Ashswag seed gated to Episode 11.
- Supabase SQL migration and authenticated Node.js API.
- Save creation uses `create_save_with_snapshot` to atomically create save metadata and the initial full campaign snapshot.
- `POST /api/saves/:id/advance` advances game and world time together and atomically persists the new snapshot and events with stale-tick protection.
- Campaign fingerprints include autonomous world state, with CI coverage.

### Not yet implemented or connected
- The starter item catalogue is not exhaustive.
- Autonomous trade intent does not yet create a fully specified trade agreement or settle NPC inventories.
- Supabase migration has not been applied and no live Supabase project is connected.
- Render has no service; there is no deployed API or website.
- The frontend still uses local in-memory state and is not connected to authentication or the persistent campaign API.
- Player orders can be recorded as pending, but they are not yet interpreted, validated and executed by the campaign engine.
- The save-advance endpoint exists, but the UI does not call it.
- Character personality values remain neutral provisional simulation baselines, not researched canonical traits.
- The lore panel and world roster are not yet fully synchronized with the episode-gated registry as campaign time advances.
- The autonomy model is deterministic rules code, not an AI model.
- There is no interactive world map or complete grand-strategy screen suite.
- There is no provider-neutral AI adapter or natural-language command execution.
- There is no Android APK build because there is no deployed web URL.

## Lore integrity findings

- The previous canon record `universe.private-series` attributed a private/invite-only creator-series claim to the public-server FAQ. That source does not establish the claim. The corrected research register uses the creator's E001 video description for the staged-series statement and uses the FAQ only for public-server information.
- Opening character records previously referenced IDs that did not exist in the canon registry. This branch adds source URLs/confidence and tests that every opening/future character seed references a real source record.
- E001 plot details and the E011 Ashswag report remain `COMMUNITY_REPORT` until checked against creator videos. They are not promoted to verified canon.
- The 57-character and 18-faction registries are community indexes. They support spoiler filtering, not verified character motivations, memberships, leadership or territorial claims.

## Persistence and integrity review

- The current API uses the caller's Supabase access token with the public anon key, preserving row-level security; it does not require a service-role key in the frontend.
- The SQL migration remains unapplied. Before applying it, review the `SECURITY DEFINER` save-ownership helper, its search path and function grants against Supabase security guidance.
- Campaign fingerprints include autonomous world fields. Keep tests covering all mutable persisted state as the schema evolves.
- Tick advancement is protected by a database row lock and stale-tick check. Player-order insertion and eventual execution still need a single validated transactional path.

## CI findings

The latest main run `#82` passed all 31 tests but failed `npm run build` because TypeScript could not prove that a nullable `firstSeenEpisode` value was non-null inside the character registry filter. The fix is to destructure the value in the filter callback so the null check narrows the local variable. No production build is currently verified green on this head.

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
- [x] Combine economic and autonomous world state into one campaign snapshot.
- [ ] Research personality, motivations, knowledge and relationships instead of using neutral baselines.
- [ ] Give every autonomous action a complete, validated consequence.
- [ ] Add dynamic episode disclosure and future-character introduction.
- [ ] Add faction membership, leadership and stability transitions with tests.

### Phase 3 — Persistence and accounts
- [x] Add atomic initial save + snapshot creation.
- [x] Add atomic tick advancement with row locking, stale-write protection, snapshots and event records.
- [ ] Review and test the SQL migration, especially RLS helper security and grants.
- [ ] Choose/confirm the Supabase project and cost.
- [ ] Apply migrations to the approved project.
- [ ] Implement authenticated frontend sessions and owner-scoped save access.
- [ ] Connect the frontend to save/load/advance endpoints.
- [ ] Implement transactional player-order validation and execution.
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

## Immediate next work

1. Fix the registry nullability build error and add source-provenance tests.
2. Connect the episode-gated registry to the campaign's actual episode clock.
3. Connect the frontend to the authenticated save/load/advance API after Supabase approval.
4. Add transactional player-order validation/execution.
5. Expand researched character and faction behaviour.
