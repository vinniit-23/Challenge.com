# 07 — Database Design

## 1. Model groups

### Shared definition/template collections

- `users` — account identity (not a definition; account entity).
- `quests` — Quest definition.
- `challenges` — Challenge definition; `quest` is nullable.
- `milestones` — shared Milestone definitions for a Challenge.

### User-specific enrollment and progress collections

- `questparticipations` — one user's enrollment in one Quest.
- `participations` — one user's participation in one Challenge, with optional Quest context.
- `milestoneprogressions` — one participant's progress for one shared Milestone.

### Deferred collections

- `proofs`, `userstreaks`, `battles`, `battlecontestants` — retain as future scaffolding if useful; do not make MVP workflow dependent on them.

## 2. Logical field design

### `challenges`

- `createdBy`: `ObjectId`, ref `users`.
- `quest`: nullable `ObjectId`, ref `quests`.
- Other definition fields: title, goal, entryDate, deadline, visibility/lifecycle.

### `milestones`

- `challengeId`: required `ObjectId`, ref `challenges`.
- `title`, normalized `titleKey`, description.
- No per-user `status` field.

### `questparticipations`

Essential fields:

- `user`: required `ObjectId`, ref `users`.
- `questId`: required `ObjectId`, ref `quests`.
- Optional membership lifecycle/invitation/joined/completed timestamps according to product rules.

### `participations`

Essential fields:

- `user`: required `ObjectId`, ref `users`.
- `challengeId`: required `ObjectId`, ref `challenges`.
- `questId`: nullable `ObjectId`, ref `quests`.
- Optional per-Challenge membership lifecycle/invitation/joined/completed timestamps according to product rules.

Meaning of `questId`:

- `null`: the Participation is for a standalone Challenge.
- non-null: the Participation is for a Challenge that belongs to that Quest and was created through Quest enrollment.

Do not add `questParticipationId` merely to represent the same relationship; the clarified target design uses `user`, `challengeId` and optional `questId`. If later requirements need multiple historical enrollment attempts, revisit the association and attempt identity explicitly.

### `milestoneprogressions`

Essential fields:

- `participationId`: required `ObjectId`, ref `participations`.
- `milestoneId`: required `ObjectId`, ref `milestones`.
- `status`, `completedAt`.

The supplied existing schema also stores `challengeId`. Since it is derivable through Participation and Milestone, prefer removing it unless a concrete query/performance requirement justifies denormalization. If retained, validate that all three references point to the same Challenge.

## 3. Cross-document invariants

The backend must enforce:

1. `Challenge.quest == null` => direct Participation uses `questId == null`.
2. `Challenge.quest == Q` => Participation must use `questId == Q`.
3. A Quest-origin Participation is created only if `QuestParticipation(user, Q)` exists or is being created in the same enrollment transaction.
4. A user cannot create a Participation for only one child Challenge of a Quest through a direct join API.
5. A MilestoneProgression's Milestone must belong to the same Challenge as the Participation.
6. A Quest join creates one Participation for every Challenge in that Quest.

Mongoose `ref` definitions do not enforce these invariants automatically.

## 4. Mongoose reference configuration

Use static `ref` for fixed target models:

```js
challengeId: { type: mongoose.Schema.Types.ObjectId, ref: "challenges" }
questId: { type: mongoose.Schema.Types.ObjectId, ref: "quests", default: null }
user: { type: mongoose.Schema.Types.ObjectId, ref: "users" }
participationId: { type: mongoose.Schema.Types.ObjectId, ref: "participations" }
milestoneId: { type: mongoose.Schema.Types.ObjectId, ref: "milestones" }
```

Use `refPath` only when another field on the same document actually stores the model name. The supplied audit reports that Participation and QuestParticipation currently use `refPath` as if it were a fixed model name; correct this in the target schema.

## 5. Index recommendations

After deciding rejoin/attempt behavior and cleaning existing data, consider:

- `QuestParticipation`: unique `{ user: 1, questId: 1 }` if one record per user/Quest is the chosen lifetime model.
- `Participation`: unique `{ user: 1, challengeId: 1 }` if one record per user/Challenge is the chosen lifetime model. This applies to both standalone and Quest-origin Challenges.
- `MilestoneProgression`: unique `{ participationId: 1, milestoneId: 1 }` (already reported in the existing schema audit).
- `Milestone`: if titles must be case/whitespace-insensitively unique within a Challenge, unique `{ challengeId: 1, titleKey: 1 }` rather than indexing raw `title` only.

Do not blindly add unique indexes before resolving duplicate records and rejoin behavior. If repeat attempts are allowed, define an attempt/version field or a different active-record uniqueness strategy.

## 6. Quest enrollment write sequence

Within one transaction where supported:

1. Insert QuestParticipation.
2. Load every Challenge where `quest == questId`.
3. Insert one Participation per Challenge with `questId == questId`.
4. Load each Challenge's Milestones.
5. Insert progression rows for each `(participationId, milestoneId)` pair.
6. Commit only if all required inserts succeed.

The client must not provide a subset of child Challenge IDs.

## 7. Existing schema observations to reconcile

The provided Cursor report states that:

- `Participation` has `challengeId`, optional `questId`, `user`, `invitedBy`, status and invitation fields.
- `QuestParticipation` has `questId`, `user`, status and invitation fields.
- `MilestoneProgression` has `participationId`, `milestoneId`, `challengeId` and status.
- `Milestone` has no status; it has `challengeId`, title, `titleKey` and description.
- Participation/QuestParticipation fixed refs are currently configured using incorrect `refPath` values.
- Participation/QuestParticipation don't currently have the compound uniqueness constraints described above.

These are audit-snapshot findings. Compare the stabilized branch and database before changing fields or indexes.
