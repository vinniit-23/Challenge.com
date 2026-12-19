# 04 — Domain Workflows

## 1. Workflow A: Directly join a standalone Challenge

**Precondition:** `Challenge.quest == null`.

1. Authenticated user requests to join a Challenge.
2. Backend loads the Challenge and checks that it exists, is joinable and visible to the user.
3. Backend verifies `Challenge.quest == null`.
4. Backend creates `Participation(user, challengeId, questId: null)`.
5. Backend loads the Challenge's shared Milestone definitions.
6. Backend creates one `MilestoneProgression` per Milestone, tied to the new Participation.
7. Backend returns the Participation and progress summary.

If `Challenge.quest != null`, reject this direct enrollment path. The user must join the parent Quest.

## 2. Workflow B: Join a complete Quest

**Precondition:** Quest exists, is joinable and contains the Challenges intended for enrollment.

1. Authenticated user requests to join Quest `Q`.
2. Backend validates visibility, invitation eligibility (if used), lifecycle and duplicate enrollment.
3. Backend loads every Challenge where `Challenge.quest == Q._id`.
4. Backend creates one `QuestParticipation(user=U, questId=Q._id)`.
5. For each child Challenge `C`, backend creates `Participation(user=U, challengeId=C._id, questId=Q._id)`.
6. For every generated Participation, backend loads the shared Milestones for that Challenge.
7. Backend creates one `MilestoneProgression(participationId=P, milestoneId=M)` for every such Milestone.
8. Backend commits the operation and returns the QuestParticipation plus child Participation/progress summaries.

The client submits the Quest ID only. It must not submit a subset of child Challenge IDs to choose which Challenges to join.

### Atomicity and retries

Quest enrollment writes multiple documents across multiple collections. Prefer a MongoDB transaction where the deployment supports transactions (replica set/sharded cluster). If transactions are unavailable, implement explicit idempotency and repair/retry behavior. Do not return success if only some child Participations were created.

Use unique indexes as a second line of defense against concurrent duplicate requests. A pre-check alone is not enough to prevent race conditions.

## 3. Workflow C: Enforce the two enrollment paths

| Challenge definition | Allowed enrollment | Participation.questId |
|---|---|---|
| `Challenge.quest == null` | Direct Challenge enrollment | `null` |
| `Challenge.quest == Q` | Join Quest `Q`; system creates the child Participation | `Q._id` |

A direct request to join a Quest-linked Challenge must fail even if the user is authenticated. The frontend should hide/replace the child join button, but backend enforcement is mandatory.

## 4. Workflow D: Complete a Milestone

1. User requests an update to a MilestoneProgression.
2. Backend loads the progression and its Participation.
3. Backend verifies `Participation.user` is the authenticated user.
4. Backend loads the referenced Milestone.
5. Backend verifies `Milestone.challengeId == Participation.challengeId`.
6. Backend validates the requested state transition.
7. Backend updates the MilestoneProgression, not the shared Milestone.
8. Backend invokes the Challenge completion check if required.

The same Milestone definition is used by every participant. Only the progression record changes when an individual user completes it.

## 5. Workflow E: Evaluate Challenge completion

Recommended rule, pending final product confirmation:

- Evaluate MilestoneProgression records for one specific Participation.
- The Participation is complete when all required Milestones for its Challenge are completed.
- Never evaluate progress by looking at shared Milestone status, because Milestone definitions do not contain a participant's status.
- Do not mix records belonging to different users or Participations.

If zero-Milestone Challenges are allowed, define whether they complete immediately or are invalid to join. Recommended MVP: require at least one Milestone before a Challenge is joinable.

## 6. Workflow F: Evaluate Quest completion

Recommended rule, pending confirmation that every child Challenge is mandatory:

- Load child Participations for the same `user` and `questId`.
- QuestParticipation becomes completed when every required child Participation is completed.
- One user's Quest completion must not depend on another user's records.
- Closing a Quest definition and completing one user's QuestParticipation are different operations.

## 7. Workflow G: Definition changes after enrollment

The source does not establish a policy for editing Quest composition or Milestone definitions after users join.

Choose one policy before implementing edit endpoints:

- **Freeze policy:** lock the child Challenge set and Milestone definitions after enrollment starts; or
- **Backfill/version policy:** allow changes and update existing participants' progression records deterministically, ideally with definition versions.

For an MVP, freezing structural changes after the first enrollment is the simpler option, but it is a recommendation, not a confirmed requirement.
