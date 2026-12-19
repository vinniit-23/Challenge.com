# 11 — Implementation Roadmap

This roadmap assumes the backend startup has been stabilized. The supplied audits describe an earlier source snapshot; verify the actual current branch and tests before making changes.

## Phase 0 — Preserve the stable baseline

- Confirm a clean Git baseline commit and recovery branch.
- Verify `.env`, secrets, `node_modules`, build output and logs are ignored.
- Record current startup, MongoDB connection and auth test results.
- Back up the database before schema changes.

**Exit criteria:** known-good baseline that can be restored.

## Phase 1 — Approve domain decisions

- Confirm the definition entities: Quest, Challenge, Milestone.
- Confirm user-specific records: QuestParticipation, Participation, MilestoneProgression.
- Confirm standalone vs Quest-linked enrollment rules.
- Confirm `Participation.questId` meaning (`null` vs parent Quest ID).
- Confirm shared Milestone definition and per-participant progression.
- Decide rejoin, definition-editing, deadline and deletion policies.

**Exit criteria:** approved ER diagram and ADRs; no ambiguity in enrollment invariants.

## Phase 2 — Reconcile schemas

- Use fixed `ref` values for fixed model targets.
- Ensure Challenge.quest is nullable and references `quests`.
- Ensure Participation contains `user`, `challengeId` and nullable `questId` with the agreed meanings.
- Ensure QuestParticipation contains `user` and `questId`.
- Ensure Milestone belongs to Challenge and has no participant status.
- Ensure MilestoneProgression links Participation + Milestone and holds participant status.
- Decide whether to remove the redundant MilestoneProgression.challengeId.
- Normalize status enum values, including the reported trailing space, with a data migration if records already exist.
- Add indexes only after resolving rejoin semantics and existing duplicates.

**Exit criteria:** schemas, indexes and ER diagram agree; migrations tested on a database copy.

## Phase 3 — Implement the two enrollment paths

### A. Standalone Challenge

- Verify Challenge exists and `quest == null`.
- Create one Participation with `questId: null`.
- Create progression records for the Challenge's shared Milestones.
- Reject the operation if Challenge.quest is non-null.

### B. Quest enrollment

- Verify Quest exists and user may join it.
- Create one QuestParticipation.
- Find all Challenges whose `quest` equals the Quest ID.
- Create one Participation per child Challenge with `questId` equal to the Quest ID.
- Create one MilestoneProgression per Milestone per Participation.
- Use a transaction or robust idempotent recovery.
- Do not accept child Challenge IDs from the client as a subset selector.

**Exit criteria:** standalone enrollment works only for standalone Challenges; joining a Quest creates records for every child Challenge; direct child enrollment is rejected; duplicate/concurrent requests are safe.

## Phase 4 — Implement progression and completion

- Update MilestoneProgression, never the shared Milestone definition, when a user completes a step.
- Verify progression ownership through Participation.user.
- Verify Milestone.challengeId matches Participation.challengeId.
- Implement/reuse Challenge completion evaluation in `challenge.services.js`.
- Implement/reuse Quest completion evaluation in `quest.services.js`.
- Scope each completion query to the current user's exact Participation/Quest context.
- Define deadline evaluation server-side; do not rely on a frontend timer for enforcement.

**Exit criteria:** one user's milestone completion updates only their progression; Challenge and Quest completion calculations do not mix users' records.

## Phase 5 — Authorization, visibility and lifecycle

- Apply owner checks to Quest, Challenge and Milestone definition mutations.
- Apply participant ownership checks to Participation and MilestoneProgression operations.
- Enforce visibility and invitation rules.
- Implement leave/drop/rejoin behavior.
- Implement definition freeze or version/backfill behavior.
- Implement archive/delete policy that preserves participant history.

**Exit criteria:** authorization tests pass; private and participant-specific data do not leak.

## Phase 6 — API contracts and tests

- Standardize routes and request/response payloads.
- Validate IDs, enums, date ordering and cross-entity consistency.
- Standardize JSON errors and HTTP codes.
- Add tests for both enrollment paths, duplicate requests, partial failure, ownership and progression.
- Publish OpenAPI/Postman/Markdown API reference.

**Exit criteria:** stable and tested API contracts.

## Phase 7 — Frontend integration

- Implement authentication pages and route protection.
- Implement Quest browse/detail/create flows.
- Show Join Quest for Quest-linked Challenges at the Quest level.
- Show Join Challenge only for standalone Challenges.
- Display every child Challenge for an enrolled Quest.
- Show each user's MilestoneProgression and Challenge/Quest progress.

**Exit criteria:** end-to-end user journeys work in the UI.

## Phase 8 — Deferred product features

After the core MVP is reliable, implement Proofs, Streaks, Battles and other enhancements.

## Required acceptance tests

1. Joining a standalone Challenge creates one Participation with `questId: null` and its progression rows.
2. Attempting direct enrollment in a Quest-linked Challenge is rejected.
3. Joining a Quest with three child Challenges creates one QuestParticipation and three Participations with the same Quest ID.
4. Quest enrollment creates progress rows for every Milestone in every child Challenge.
5. If any enrollment write fails, no partial enrollment is committed or a retry repairs it deterministically.
6. Duplicate and concurrent joins do not create duplicate membership/progression rows.
7. A MilestoneProgression cannot connect a Participation to a Milestone from another Challenge.
8. User A cannot read or change User B's Participation or progression.
9. Completing a shared Milestone changes only the current participant's progression record.
10. Challenge completion is calculated for one Participation only.
11. Quest completion is calculated from the same user's child Participations for that Quest only.
12. Adding/removing Challenges or Milestones after enrollment follows the approved freeze/version policy.
