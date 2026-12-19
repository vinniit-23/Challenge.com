# 01 — Product Scope

**Product:** Challenge.com  
**Document status:** Updated to reflect the product owner's clarification, 18 December 2026.

## 1. Product summary

Challenge.com is a platform where users create Challenges, optionally group Challenges into Quests, and track their work through shared Milestone definitions. Users can participate in a standalone Challenge directly or join a complete Quest containing multiple Challenges.

## 2. Confirmed product rules

### 2.1 A Challenge can be standalone or belong to a Quest

- A standalone Challenge has `Challenge.quest = null`.
- A Quest-linked Challenge has `Challenge.quest = <Quest ObjectId>`.
- A Challenge belongs to at most one Quest.

### 2.2 Enrollment depends on the Challenge type

**Standalone Challenge:** the user may join the Challenge directly. The backend creates a `Participation` with `questId: null`.

**Quest-linked Challenge:** the user cannot join the child Challenge independently. The user must join the parent Quest. The backend creates one `QuestParticipation` for the Quest and one `Participation` for every Challenge belonging to that Quest. Each generated `Participation` stores the parent Quest ID in `questId`.

The child `Participation` documents are per-user progress records. They do not mean that the user separately joined each child Challenge.

### 2.3 Definitions are shared; progress is per participant

- `Quest` is a shared definition/template for a group of Challenges.
- `Challenge` is a shared definition/template for a goal.
- `Milestone` is a shared definition/template of a step within one Challenge.
- `QuestParticipation` records a user's enrollment in a Quest.
- `Participation` records a user's participation in one Challenge, whether standalone or reached through a Quest.
- `MilestoneProgression` records one participant's progress against one shared Milestone.

The Milestone definition is the same for every participant. User A and User B do not get separate copies of the Milestone; they get separate `MilestoneProgression` records for that same Milestone.

## 3. Core MVP scope

1. User accounts and authentication.
2. Create, read, update and manage Quest definitions.
3. Create, read, update and manage Challenge definitions, including standalone and Quest-linked Challenges.
4. Create and manage shared Milestone definitions under a Challenge.
5. Join a standalone Challenge directly.
6. Join a Quest as a whole, which creates the user's Participation records for every child Challenge.
7. Initialize and update participant-specific MilestoneProgression records.
8. Evaluate Challenge and Quest completion using the correct participant records.
9. Enforce ownership, visibility and participant authorization.

## 4. Deferred features

The existing source audit identifies these as planned or scaffolded, not complete MVP behavior:

- Battles and battle contestants.
- Proof submission and moderation.
- Streak calculations.
- Profile/avatar upload and external file storage.
- Notifications, chat/realtime updates, analytics, payments and advanced discovery.

Keep existing scaffolding if useful, but do not make the MVP dependent on these modules.

## 5. Core user journeys

### Journey A — Join a standalone Challenge

1. A creator creates a Challenge without assigning a Quest (`quest = null`).
2. The creator defines its Milestones.
3. A user selects Join Challenge.
4. The backend confirms the Challenge is standalone and joinable.
5. The backend creates one `Participation(user, challenge, questId: null)`.
6. The backend creates one `MilestoneProgression` for each Milestone in that Challenge.

### Journey B — Join a Quest

1. A creator creates a Quest.
2. The creator creates multiple Challenges and associates each with that Quest.
3. The creator defines shared Milestones for each Challenge.
4. A user selects Join Quest.
5. The backend creates one `QuestParticipation(user, quest)`.
6. For every Challenge where `Challenge.quest == quest._id`, the backend creates one `Participation(user, challenge, questId: quest._id)`.
7. For every generated Participation, the backend creates progression records for that Challenge's Milestones.
8. The participant works through all child Challenges. The user does not independently enroll in any one child Challenge.

## 6. Explicit non-goals for the MVP

- Joining only one child Challenge from a Quest.
- Creating a child Participation for a Quest-linked Challenge through a public standalone-join operation.
- Creating a separate Milestone definition per participant.
- Moving every controller's logic into service files.
- Replacing the current backend organization solely to adopt a different architecture pattern.

## 7. Decisions still requiring product-owner confirmation

These points are not established by the supplied code audit or by the clarified enrollment model:

1. Can a user leave and later rejoin a Quest or Challenge? Does the old progress resume or start a new attempt?
2. Can the creator participate in their own Quest or Challenge?
3. Can new Challenges be added to a Quest after users have joined? If yes, should existing Quest participants automatically receive Participation and MilestoneProgression records for the new Challenge?
4. Can Milestone definitions be added, removed or edited after participation starts? If yes, how are existing participants' progression records reconciled?
5. Are all child Challenges mandatory for Quest completion?
6. What should happen when a Challenge/Quest deadline passes?
7. What are the exact meanings of `personal`, `private`, `public` and `invited` visibility values?
8. Are invitations in the MVP, and who can invite a user?
