# 06 — Authorization Matrix

## 1. Principles

- Authentication identifies the user; authorization decides whether they may perform an operation.
- Derive the acting user from the authenticated principal, not a client-supplied `userId`.
- Enforce enrollment and ownership rules on the backend, not only in the UI.
- Scope all participant-progress reads and writes to the owning user unless an explicit moderator/creator permission is defined.

## 2. Proposed MVP matrix

| Action | Resource creator | Enrolled participant | Other authenticated user | Anonymous |
|---|---:|---:|---:|---:|
| Create Quest/Challenge | Yes | Yes | Yes | No |
| Edit own Quest/Challenge | Yes | No | No | No |
| View public definitions | Yes | Yes | Yes | Product decision |
| View private definitions | Yes | If authorized | No | No |
| Join a Quest | If self-enrollment allowed | Already enrolled | If visibility/invitation allows | No |
| Join standalone Challenge | If standalone is joinable | Already enrolled | If visibility/invitation allows | No |
| Directly join a Quest-linked Challenge | No | No | No | No |
| Read own QuestParticipation | Yes, if own record | Yes | No | No |
| Read own Participation | Yes, if own record | Yes | No | No |
| Create/edit Milestone definition | Challenge/Quest owner, subject to edit policy | No | No | No |
| Update own MilestoneProgression | No, unless also participant | Yes, own progression only | No | No |
| Update another user's progression | No | No | No | No |

Creator self-enrollment, public anonymous reads and invitation behavior require product confirmation.

## 3. Enrollment authorization

### Standalone Challenge

1. Authenticate user.
2. Load Challenge.
3. Verify `Challenge.quest == null`.
4. Verify Challenge visibility/lifecycle and eligibility.
5. Create `Participation(user=currentUser, challengeId, questId:null)` and its progression rows.

### Quest enrollment

1. Authenticate user.
2. Load Quest and verify it is joinable and visible to the user.
3. Verify invitation eligibility if invitations are enabled.
4. Verify no conflicting existing QuestParticipation/attempt.
5. Create QuestParticipation and all child Participation/progression records.

### Quest-linked Challenge

If `Challenge.quest != null`, there is no independent child-Challenge enrollment operation. Access to its participant features requires the user to have the appropriate QuestParticipation and corresponding Participation for that Challenge.

## 4. Milestone progression authorization

For every progression update:

1. Load MilestoneProgression.
2. Load its Participation.
3. Verify `Participation.user == req.user._id`.
4. Verify Participation is eligible for updates under the lifecycle policy.
5. Verify the Milestone belongs to the same Challenge as the Participation.
6. If `Participation.questId != null`, verify the user still has an eligible QuestParticipation for that Quest.

Do not authorize solely because the request contains a valid progression ID.

## 5. Ownership chain

- Editing a Quest requires Quest creator ownership.
- Editing a Challenge requires Challenge creator ownership and, for Quest-linked Challenges, consistency with parent Quest ownership policy.
- Editing Milestone definitions requires ownership of the parent Challenge (and any Quest-level restrictions).
- Updating MilestoneProgression requires ownership of the Participation by the authenticated user.

## 6. Visibility semantics

The existing enum contains `private`, `public`, `personal`, `invited`, but the source does not fully define their meaning. Before implementation, document whether:

- `personal` means owner-only;
- `private` means hidden but accessible to invited users;
- `invited` is actually a visibility mode or should instead be invitation state.

Keep resource visibility separate from invitation status (`pending`, `accepted`, `rejected`).

## 7. Required security tests

- Directly joining a Quest-linked Challenge is rejected.
- A user cannot create a Participation with a forged `questId` or mismatched parent Quest.
- A user cannot create a Quest-origin Participation without a matching QuestParticipation.
- A user cannot update another user's Participation or MilestoneProgression.
- A user cannot update a Milestone belonging to another Challenge.
- User-scoped list endpoints never return other users' progress records.
