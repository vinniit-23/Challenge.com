# Challenge.com — Architecture Documentation

**Version:** Domain model corrected to product-owner clarification, 18 December 2026.

## Confirmed domain model

Challenge.com has three shared definition/template entities:

- **Quest**: groups Challenges.
- **Challenge**: can be standalone (`quest = null`) or belong to one Quest.
- **Milestone**: shared definition/step belonging to one Challenge; the same Milestone definition applies to all participants.

It has three user-specific enrollment/progress entities:

- **QuestParticipation**: records that a user joined a Quest.
- **Participation**: records that a user participates in a Challenge. Its `questId` is `null` for standalone Challenge participation and is the parent Quest ID for Quest-linked Challenge participation.
- **MilestoneProgression**: records one user's progress for one shared Milestone, linked by Participation and Milestone.

## Two enrollment paths

1. **Standalone Challenge:** user joins directly; create `Participation(user, challengeId, questId: null)` and progression records.
2. **Quest:** user joins the complete Quest; create one QuestParticipation, then a Participation for every child Challenge with the Quest ID in `Participation.questId`, then progression records for every Milestone in those Challenges.

A Quest-linked Challenge cannot be joined independently. The backend must reject direct child-Challenge enrollment.

## Code architecture decision

Keep the existing controller-led structure. Keep `challenge.services.js` and `quest.services.js` for genuinely reused logic (especially completion checks). Do not migrate all endpoint logic into services. Extract a complex multi-model enrollment operation only where doing so improves clarity, transaction handling or reuse.

## Documents

1. `01-product-scope.md` — boundaries and journeys.
2. `02-domain-glossary.md` — entity responsibilities.
3. `03-domain-relationships.md` — logical relationships, invariants and ER diagram.
4. `04-domain-workflows.md` — standalone enrollment, Quest enrollment, progress and completion.
5. `05-status-lifecycle.md` — definition vs participant lifecycle.
6. `06-authorization-matrix.md` — who can access/change each resource.
7. `07-database-design.md` — fields, references, indexes and data consistency.
8. `08-backend-architecture.md` — controller-led architecture and selective services.
9. `09-api-contracts.md` — proposed API surface and enrollment contracts.
10. `10-architecture-decisions.md` — confirmed decisions, recommendations and open questions.
11. `11-implementation-roadmap.md` — dependency-ordered implementation plan.

## Evidence labels

- **Confirmed:** explicitly clarified by the product owner.
- **Existing:** reported in the supplied source-code/model audit.
- **Recommended:** engineering proposal, not yet a product requirement.
- **Open:** requires a product decision before implementation.

The source audits were produced against an earlier code snapshot. Recheck the stabilized branch and actual database before schema migrations or assuming that a previously reported defect still exists.

## Recommended reading order

Read `01`, `02`, `03`, `04`, `10`, `07`, `08`, then `09` and `11`.
