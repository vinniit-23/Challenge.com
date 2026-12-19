# 09 — API Contracts (Proposed MVP Surface)

These are proposed resource-oriented endpoint patterns, not a claim that the current router files already expose them. Keep the existing `/v1/api` prefix unless there is a deliberate versioning decision.

## 1. Quests

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/v1/api/quests` | Create a Quest definition. |
| GET | `/v1/api/quests` | List Quests visible to the requester. |
| GET | `/v1/api/quests/:questId` | Retrieve Quest definition and its child Challenges. |
| PATCH | `/v1/api/quests/:questId` | Update own Quest, subject to enrollment/edit rules. |
| DELETE | `/v1/api/quests/:questId` | Archive/delete according to history policy. |
| POST | `/v1/api/quests/:questId/participations` | Join the complete Quest. |
| GET | `/v1/api/quests/:questId/participation` | Retrieve current user's QuestParticipation. |
| DELETE | `/v1/api/quests/:questId/participation` | Leave/drop Quest, subject to the leave policy. |

## 2. Challenges

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/v1/api/challenges` | Create a standalone or Quest-linked Challenge definition. |
| GET | `/v1/api/challenges` | List Challenges visible to the requester. |
| GET | `/v1/api/challenges/:challengeId` | Retrieve Challenge definition. |
| PATCH | `/v1/api/challenges/:challengeId` | Update own Challenge, subject to composition rules. |
| DELETE | `/v1/api/challenges/:challengeId` | Archive/delete according to history policy. |
| POST | `/v1/api/challenges/:challengeId/participations` | Join only if Challenge is standalone (`quest == null`). |
| GET | `/v1/api/challenges/:challengeId/participation` | Retrieve current user's Participation, if enrolled. |

The direct Challenge participation endpoint must reject any Challenge with non-null `quest`. The user must join the parent Quest instead. Do not create a second endpoint that lets a user select one child Challenge from a Quest.

## 3. Milestones and progression

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/v1/api/challenges/:challengeId/milestones` | Add a shared Milestone definition. |
| GET | `/v1/api/challenges/:challengeId/milestones` | List shared Milestone definitions. |
| PATCH | `/v1/api/milestones/:milestoneId` | Edit definition if edit policy permits. |
| DELETE | `/v1/api/milestones/:milestoneId` | Delete definition if no conflicting participant history. |
| GET | `/v1/api/participations/:participationId/milestone-progressions` | Get the current user's progress for a Challenge Participation. |
| PATCH | `/v1/api/milestone-progressions/:progressionId` | Update the current user's progression. |

## 4. Quest enrollment contract

### Request

`POST /v1/api/quests/:questId/participations`

For immediate public enrollment, request body should normally be empty. Do not accept a client-provided subset of child Challenge IDs.

### Server behavior

1. Validate the Quest and enrollment eligibility.
2. Create one QuestParticipation for the authenticated user and Quest.
3. Find all Challenges with `Challenge.quest == questId`.
4. Create a Participation for every child Challenge with `questId == questId`.
5. Create progression records for every shared Milestone on each Challenge.
6. Complete the operation atomically or with deterministic idempotent recovery.

### Success response (illustrative)

```json
{
  "success": true,
  "data": {
    "questParticipation": { "id": "...", "questId": "...", "status": "progress" },
    "participations": [
      { "id": "...", "challengeId": "...", "questId": "...", "status": "pending" }
    ]
  },
  "message": "Joined quest successfully"
}
```

## 5. Standalone Challenge enrollment contract

### Request

`POST /v1/api/challenges/:challengeId/participations`

### Server behavior

1. Load Challenge.
2. Reject if `Challenge.quest != null`.
3. If `Challenge.quest == null`, create `Participation(user, challengeId, questId:null)`.
4. Create progression rows for every Milestone definition in that Challenge.

### Rejection response (illustrative)

HTTP 409:

```json
{
  "success": false,
  "error": {
    "code": "CHALLENGE_REQUIRES_QUEST_ENROLLMENT",
    "message": "This Challenge belongs to a Quest. Join the complete Quest to participate."
  }
}
```

## 6. Consistent response envelope

Recommended success:

```json
{
  "success": true,
  "data": {},
  "message": "Operation completed successfully"
}
```

Recommended error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The request is invalid",
    "details": []
  }
}
```

Use HTTP 204 only with an empty body. Keep HTTP status and any body status metadata consistent.

## 7. Contract checklist for every endpoint

Document method/path, authentication, authorization, params/query/body, validation, response code/body, side effects, idempotency, and failure cases. Add tests for cross-user access and invalid Quest/Challenge relationships.
