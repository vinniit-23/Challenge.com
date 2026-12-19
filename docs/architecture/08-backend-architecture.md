# 08 — Backend Code Architecture

## 1. Decision: retain the controller-led architecture

The original project intent is to keep most endpoint-specific logic in controllers and use the existing `services/` directory only for logic that is reused or benefits from a shared domain operation.

Do **not** migrate every controller's business logic into services. That would create a broad refactor without a demonstrated need.

## 2. Responsibilities

| Component | Responsibility |
|---|---|
| Routes | Declare HTTP method/path and middleware/controller mapping. |
| Validators | Validate request body, params and query values. |
| Middleware | Authentication, authorization helpers, error forwarding and shared request handling. |
| Controllers | Handle HTTP input/output, perform endpoint-specific orchestration and call models/helpers. |
| Services | Hold genuinely reusable logic (for example Challenge/Quest completion checks) or a complex cross-controller operation that needs one consistent implementation. |
| Models | Mongoose schemas, field validation, indexes, hooks and simple model methods. |
| Utils | Shared low-level helpers, constants, errors and response construction. |

Controllers should not become unstructured files, but they do not need to be emptied into service classes. Extract only when reuse, transaction complexity, or testability justifies it.

## 3. How to use the existing two service files

Keep:

```text
services/
  challenge.services.js
  quest.services.js
```

Recommended use:

- `challenge.services.js`: reusable Challenge completion evaluation and any genuinely shared Challenge-domain calculations.
- `quest.services.js`: reusable Quest completion evaluation and any genuinely shared Quest-domain calculations.

A focused `enrollUserInQuest` function may live in `quest.services.js` if the Quest enrollment implementation becomes a multi-document transaction or needs to be reused. If it remains a small single-route operation, it may initially stay in the relevant controller. Do not extract it only to satisfy a rigid architectural rule.

Services should receive explicit values (`userId`, `questId`, `participationId`, database session, etc.). Avoid hidden dependencies on Express `req` and `res`. Services should not send HTTP responses.

## 4. Example request flow

```text
Route
  -> authentication / validation middleware
  -> controller
       -> check request and authorization context
       -> perform endpoint-specific orchestration
       -> call reusable service where needed
       -> use Mongoose models
       -> return ApiResponse
```

For Quest enrollment:

```text
POST /quests/:questId/participations
  -> questParticipation route
  -> authenticated controller
  -> validate Quest and user eligibility
  -> transaction / enrollment operation
       -> create QuestParticipation
       -> create Participation for each child Challenge
       -> create MilestoneProgression for each shared Milestone
  -> return response
```

The service boundary is a deliberate choice, not a requirement to move all CRUD logic into services.

## 5. Suggested folder organization — no forced migration

The current structure is acceptable for the project's scale:

```text
server/src/
  config/
  routes/
  controllers/
  models/
  services/
    challenge.services.js
    quest.services.js
  validators/
  middlewares/
  utils/
  app.js
```

If the codebase grows, grouping by feature can be considered later. Do not rename/move all files during domain recovery.

## 6. Practical extraction rules

Keep logic in the controller when:

- It is specific to one endpoint.
- It is short orchestration of a simple operation.
- Extracting it would create a one-line wrapper with no reuse or clear boundary.

Extract to an existing service when:

- The same calculation/rule is needed by multiple controllers.
- It coordinates multiple domain models and requires transaction handling.
- It is a completion evaluation that must behave identically wherever invoked.
- It can be tested as a domain operation without an Express request/response object.

Do not create a service file per model by default.

## 7. Immediate architectural code rules

- Controllers own HTTP status codes and response envelopes.
- Services throw domain/application errors; the global error middleware formats them.
- Never log passwords, tokens, password hashes or secrets.
- Model references and controller query fields must match actual schema fields.
- Keep shared Milestone definitions separate from MilestoneProgression state.
- Never let the frontend choose a subset of child Challenges during Quest enrollment.
- Use MongoDB transactions or an explicit idempotent recovery strategy for Quest enrollment.
