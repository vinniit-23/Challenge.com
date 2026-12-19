# 05 — Status and Lifecycle

## 1. Keep definitions separate from participant state

Quest, Challenge and Milestone are definitions. User-specific progress belongs in QuestParticipation, Participation and MilestoneProgression. Do not put a participant's completion status on the shared Challenge or Milestone definition.

A Quest or Challenge may have a resource lifecycle (draft/open/closed/archived), while each user has a separate participation lifecycle.

## 2. Existing enums found in the supplied audit

- Participation/QuestParticipation status: `completed`, `pending`, `progress`, `dropped`, and the source value `"failed "` (trailing space).
- MilestoneProgression status: `completed`, `pending`, `progress`, `missed`.
- Invitation status: `pending`, `accepted`, `rejected`.
- Challenge and Quest currently have `isEnded` booleans and a visibility/type enum; the complete lifecycle semantics are not established by the source.

Normalize the trailing-space `failed ` value only after checking existing database records and preparing a data migration.

## 3. Suggested semantics (confirm before coding)

### Quest / Challenge definition lifecycle

- `draft`: creator is preparing the definition; not joinable.
- `open`: eligible users may enroll.
- `closed`: no new enrollment; existing participants follow the deadline/continuation policy.
- `archived`: retained for history; no new enrollment or structural edits.

Do not introduce a new status field if the existing `isEnded` field can express the intended small MVP lifecycle clearly. Conversely, do not overload `isEnded` to represent both creator closure and per-user completion.

### QuestParticipation

Represents whether a user is enrolled in a Quest and, if applicable, that user's overall Quest state.

Possible states: `pending` (invitation pending), `progress`, `completed`, `dropped`, `failed`.

### Participation

Represents the user's state for one Challenge. A QuestParticipation may be in progress while some child Participations are completed and others remain in progress.

Possible states: `pending`, `progress`, `completed`, `dropped`, `failed`.

### MilestoneProgression

- `pending`: not started.
- `progress`: underway, if the product needs an explicit started state.
- `completed`: user completed the shared Milestone definition.
- `missed`: deadline or other explicit rule made it missed.

## 4. Suggested transition rules

Confirm these before exposing status transitions to the client:

- `pending -> progress`, `dropped` or `failed`.
- `progress -> completed`, `dropped` or `failed`.
- `completed` is terminal for the current attempt unless an explicit reopen policy exists.
- `dropped` and `failed` are terminal for the current attempt unless rejoin/restart rules say otherwise.
- Client requests should not directly set Challenge Participation to `completed`; the server should derive completion from required MilestoneProgression records.

## 5. Completion aggregation

- Challenge completion is evaluated for one Participation.
- Quest completion is evaluated for one QuestParticipation and its child Participations (matched by user and quest context under the chosen schema).
- A shared Milestone definition has no completion lifecycle for an individual user.
- A Quest/Challenge definition being closed is not equivalent to every participant completing it.

## 6. Open lifecycle decisions

1. Is `pending` used for a new direct join, or only a pending invitation?
2. Does a missed Milestone automatically fail its Participation?
3. Does missing the Challenge deadline fail the Participation automatically?
4. Does a failed child Participation automatically fail the QuestParticipation?
5. Can a user leave and rejoin? Resume progress or start a new attempt?
6. What state does a QuestParticipation enter when the creator closes the Quest?
