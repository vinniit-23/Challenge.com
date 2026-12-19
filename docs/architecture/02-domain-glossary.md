# 02 — Domain Glossary

This document describes the business meaning of each entity. It deliberately distinguishes shared definitions from user-specific records.

| Entity | Meaning | Shared or user-specific? |
|---|---|---|
| User | Registered platform account. | Account |
| Quest | A definition/template grouping one or more Challenges. | Shared definition |
| Challenge | A goal definition. It may be standalone or belong to one Quest. | Shared definition |
| Milestone | A step definition belonging to one Challenge. The same definition applies to every participant. | Shared definition |
| QuestParticipation | A user's enrollment in one complete Quest. | User-specific membership |
| Participation | A user's participation in one Challenge. For a standalone Challenge it is created by direct enrollment; for a Quest-linked Challenge it is created as part of joining the Quest. | User-specific membership/progress context |
| MilestoneProgression | One participant's state for one Milestone, scoped through a Participation. | User-specific progress |

## Responsibilities and boundaries

### Quest

Stores the Quest's title, description, creator, dates, visibility and other definition-level settings. A Quest contains Challenges through each Challenge's optional `quest` reference. The Quest itself is not a user's enrollment record.

### Challenge

Stores a goal definition, creator, dates and optional parent Quest. `quest = null` means standalone. A non-null `quest` means enrollment is controlled by the parent Quest.

### Milestone

Stores the shared steps for a Challenge. It does not store an individual participant's status. Do not update a shared Milestone to `completed` when one user completes it.

### QuestParticipation

Stores which user joined which Quest. Its essential relationship is `(user, questId)`. It can also carry Quest-level membership status and timestamps if those are part of the chosen lifecycle.

### Participation

Stores which user is participating in which Challenge, and the optional Quest context:

- Standalone Challenge: `questId = null`.
- Quest-linked Challenge: `questId` equals the Challenge's parent Quest ID.

A Quest-linked Participation is created by the server's Quest enrollment workflow. It is not a separately initiated child-Challenge join.

### MilestoneProgression

Stores an individual participant's progress against one shared Milestone. It references `Participation` and `Milestone`; the Challenge is determined by validating that the Milestone's `challengeId` matches the Challenge referenced by the Participation.

## Key distinction: same Milestone, different progress

For a Challenge with Milestone `M1`:

- User A has `MilestoneProgression(participationA, M1, completed)`.
- User B has `MilestoneProgression(participationB, M1, pending)`.

There is one shared `M1` definition and separate progression records. The definition is not copied per participant.

## Invariants

1. Every `Participation` belongs to one User and one Challenge.
2. `Participation.questId` is nullable and describes the Quest context for that Challenge participation.
3. If `Challenge.quest` is null, an allowed standalone Participation must have `questId: null`.
4. If `Challenge.quest` is non-null, the user must have joined that Quest; the Participation must have `questId` equal to `Challenge.quest`.
5. A user cannot enroll in only one Challenge that belongs to a Quest.
6. A `MilestoneProgression` must link a Participation to a Milestone defined for that Participation's Challenge.
7. Milestone definitions are shared; progression states are per user/Participation.
