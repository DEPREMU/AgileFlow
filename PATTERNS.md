# AgileFlow Design Patterns

This document explains where each mandatory pattern is implemented, what problem it solves, and the key trade-offs.

## 1) Factory Method (Creational)

Location:
- src/patterns/factory/TaskFactory.ts

Problem solved:
- The UI should not contain branching logic to build Bug, Feature, and Epic tasks with different defaults.

Implementation:
- `TaskFactory` receives generic user input (`title`, `description`, `type`) and delegates object creation to concrete creators:
  - `BugTaskCreator`
  - `FeatureTaskCreator`
  - `EpicTaskCreator`
- Each creator applies type-specific defaults:
  - Bug: high priority, red tag, high-priority flag.
  - Feature: medium priority, blue tag.
  - Epic: low priority and dedicated epic icon token.

Benefits:
- Single creation entry point.
- Cleaner UI components.
- Easier to add new task types.

Trade-offs:
- More classes and abstractions for a small app.
- Requires consistent contracts between creators and task type definitions.

## 2) Adapter (Structural)

Location:
- src/patterns/adapter/IDatabase.ts
- src/patterns/adapter/LocalStorageAdapter.ts

Problem solved:
- Business logic must not depend on browser localStorage details because persistence may move to Vercel KV or another data service.

Implementation:
- `IDatabase` defines the persistence contract:
  - `saveTask(task)`
  - `getTasks()`
  - `updateTask(task)`
- `LocalStorageAdapter` implements `IDatabase` with async methods and client-safe guards.
- React logic depends on `IDatabase` behavior, not on localStorage API calls.

Benefits:
- Decouples domain logic from storage implementation.
- Simplifies future migration to cloud persistence.
- Keeps current release at 0 USD/month using browser storage.

Trade-offs:
- localStorage is browser-scoped and single-user.
- No cross-device sync in this version.

## 3) Observer (Behavioral)

Location:
- src/patterns/observer/TaskEventManager.ts
- src/patterns/observer/observers.ts

Problem solved:
- A task change should trigger multiple independent reactions (activity log, UI reaction, toasts) without tight coupling.

Implementation:
- `TaskEventManager` is the Subject.
- It publishes task events (`task_created`, `task_moved`) to registered observers.
- Concrete observers:
  - `ActivityLoggerObserver`
  - `UIUpdateObserver`
  - `ToastObserver`
- React context registers these observers and maps notifications to component state.

Benefits:
- Loose coupling between task actions and UI side effects.
- New reactions can be added without changing task logic.
- Event flow is explicit and testable.

Trade-offs:
- Requires careful event typing and lifecycle cleanup.
- More indirection than direct component callbacks.

## Budget and Deployment Impact

- Hosting on Vercel Free tier.
- Data persistence through localStorage adapter.
- No PostgreSQL/MongoDB requirement.
- Current monthly runtime infrastructure cost: 0 USD.
- Future scalability path: implement another `IDatabase` adapter (for example, Vercel KV) without rewriting board logic.