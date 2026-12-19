# 03 — Domain Relationships

## 1. Correct conceptual model

The three definition entities are `Quest`, `Challenge` and `Milestone`. The three user-specific enrollment/progress entities are `QuestParticipation`, `Participation` and `MilestoneProgression`.

- One Quest can contain many Challenges.
- A Challenge belongs to zero or one Quest (`Challenge.quest` is nullable).
- A standalone Challenge (`quest = null`) can be joined directly.
- A Quest-linked Challenge (`quest != null`) cannot be joined independently.
- One QuestParticipation represents a user's enrollment in a Quest.
- Joining a Quest creates one Participation for every Challenge in that Quest. Each generated Participation records the same Quest ID in `questId`.
- One Challenge has many shared Milestone definitions.
- One Participation has one MilestoneProgression per Milestone belonging to its Challenge.
- Different participants have different MilestoneProgression records for the same shared Milestone.

## 2. Enrollment invariants

For User `U`, Quest `Q`, child Challenge `C`, and Milestone `M`:

### Standalone Challenge

If `C.quest == null` and `U` directly joins `C`:

1. Create `Participation(user=U, challengeId=C, questId=null)`.
2. For each Milestone `M` belonging to `C`, create `MilestoneProgression(participationId=P, milestoneId=M)`.
3. Do not create a QuestParticipation.

### Quest-linked Challenge

If `C.quest == Q`:

1. The user must join `Q`, not `C` independently.
2. Create one `QuestParticipation(user=U, questId=Q)`.
3. For every Challenge `C` where `C.quest == Q`, create `Participation(user=U, challengeId=C, questId=Q)`.
4. For each child Participation, create one MilestoneProgression for every Milestone belonging to that Participation's Challenge.
5. The operation must be atomic or safely retryable; do not leave a user enrolled in only some child Challenges.

The QuestParticipation and Participation records are associated by their common `user` and `questId` values under this business invariant. The current clarified model does **not** require adding a `questParticipationId` field to Participation.

## 3. Logical ER diagram

```mermaid
erDiagram
  USER ||--o{ QUEST : creates
  USER ||--o{ CHALLENGE : creates
  QUEST o|--o{ CHALLENGE : "optional parent via Challenge.quest"

  USER ||--o{ QUEST_PARTICIPATION : enrolls
  QUEST ||--o{ QUEST_PARTICIPATION : has_enrollments

  USER ||--o{ PARTICIPATION : has
  CHALLENGE ||--o{ PARTICIPATION : tracks
  QUEST o|--o{ PARTICIPATION : "optional context via Participation.questId"

  CHALLENGE ||--o{ MILESTONE : defines
  PARTICIPATION ||--o{ MILESTONE_PROGRESSION : tracks
  MILESTONE ||--o{ MILESTONE_PROGRESSION : "progress for shared definition"
```

The diagram shows stored references/cardinality. The association between a QuestParticipation and its child Participation rows is a **business invariant**, not a direct foreign-key edge in the clarified schema: the rows share `user` and `questId`.

## 4. Suggested fields (logical target, not an automatic migration)

### `quests`

- `_id`
- `title`, `description`
- `createdBy`
- `entryDate`, `endingDate`
- visibility/lifecycle fields after semantics are finalized

### `challenges`

- `_id`
- `title`, `goal`
- `createdBy`
- `entryDate`, `deadline`
- `type`/visibility after semantics are finalized
- `quest`: nullable reference to `quests`

### `milestones`

- `_id`
- `title`, `titleKey`
- `description`
- `challengeId`

### `questparticipations`

- `_id`
- `user`
- `questId`
- membership status/invitation fields/timestamps as required

### `participations`

- `_id`
- `user`
- `challengeId`
- `questId`: nullable; null for standalone, parent Quest ID for Quest-linked Challenge
- challenge participation status/invitation fields/timestamps as required

### `milestoneprogressions`

- `_id`
- `participationId`
- `milestoneId`
- `status`
- `completedAt`

The supplied existing schema also has `challengeId` on MilestoneProgression. It is derivable from Participation and Milestone; retain it only if there is a demonstrated query/performance reason and enforce consistency. Do not maintain it casually as a second source of truth.

## 5. Relationship validation rules

On every create/update path that affects these relationships, validate:

- `Challenge.quest` references an existing Quest when non-null.
- A standalone Participation references a Challenge with `quest == null` and stores `questId == null`.
- A Quest-origin Participation references a Challenge whose `quest` equals the Participation's `questId`.
- A user has a QuestParticipation for `(user, questId)` before a Quest-origin Participation is created or accepted.
- A Milestone belongs to the same Challenge as the Participation.

MongoDB/Mongoose references do not by themselves enforce these cross-document business invariants. Enforce them in the backend workflow and tests.

## 6. Existing-schema observations from Cursor's model audit

The supplied audit reports:

- `Challenge.quest` is an optional reference to `quests`.
- `Milestone.challengeId` references `challenges`.
- `Participation` currently has `challengeId`, optional `questId`, `user`, status and invitation metadata.
- `QuestParticipation` currently has `questId`, `user`, status and invitation metadata.
- `MilestoneProgression` currently has `participationId`, `milestoneId`, `challengeId` and status.
- The `refPath` values on Participation and QuestParticipation are incorrectly used as if they were fixed model references. Use fixed `ref` values for fixed target models.
- The existing MilestoneProgression unique index on `(participationId, milestoneId)` matches the intended per-participant progress relationship.

These are observations of the supplied audit snapshot. Recheck the stabilized code before applying migrations.
