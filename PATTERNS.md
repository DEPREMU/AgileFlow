# AgileFlow Design Patterns

This document describes the implemented patterns, concrete files, architecture rationale, and trade-offs in the current codebase.

Last updated: 2026-04-16

## 1) Factory Method (Creational)

Location:

- src/patterns/factory/TaskFactory.ts
- src/patterns/types.ts

### Problem Addressed

Task creation requires consistent defaults and type-specific domain rules. If those rules are implemented directly in React components, the presentation layer becomes coupled to business decisions.

### Implementation

- `TaskFactory.createTask(title, description, type)` is the single creation entry point.
- The factory builds a normalized `ITask` baseline and applies type-specific rules:
  - `Bug`: `High` priority, `Bug` tag, red visual flag.
  - `Feature`: `Medium` priority.
  - `Epic`: `Low` priority, Epic icon flag.
- `status` starts at `ToDo`.
- `id` uses `crypto.randomUUID()` with safe fallback when unavailable.

### UML Class Diagram

```mermaid
classDiagram
    class TaskFactory {
        +createTask(title: string, description: string, type: TaskType): ITask
    }

    class ITask {
        <<interface>>
        +id: string
        +title: string
        +description: string
        +type: TaskType
        +status: TaskStatus
        +priority: TaskPriority
        +tags: string[]
        +metadata: TaskMetadata
    }

    class TaskType {
        <<enumeration>>
        Bug
        Feature
        Epic
    }

    class TaskStatus {
        <<enumeration>>
        ToDo
        InProgress
        Done
    }

    class TaskPriority {
        <<enumeration>>
        High
        Medium
        Low
    }

    TaskFactory --> ITask : creates
    ITask --> TaskType
    ITask --> TaskStatus
    ITask --> TaskPriority
```

### Benefits

- Separation of concerns: domain creation rules stay outside UI.
- Consistent task initialization across all entry points.
- Extensible with new task types without changing consuming components.

### Trade-offs

- The factory may grow as new rules are introduced.
- Requires strict typing discipline to prevent invalid literals.

### Alternative Solutions Considered

- **Builder Pattern**: Rejected because AgileFlow tasks have a compact, fixed shape. A builder would add ceremony without improving clarity.
- **Inline object creation in UI components**: Rejected because it duplicates logic and weakens architectural boundaries.

## 2) Adapter (Structural)

Location:

- src/patterns/adapter/IDatabase.ts
- src/patterns/adapter/LocalStorageAdapter.ts

### Problem Addressed

The app needs persistence while keeping domain and UI layers independent from browser-specific storage APIs.

### Implementation

- `IDatabase` defines an abstraction used by the application layer:
  - `saveTask(task): Promise<void>`
  - `getTasks(): Promise<ITask[]>`
  - `updateTask(task): Promise<void>`
- `LocalStorageAdapter` implements this contract and encapsulates:
  - serialization and parsing logic,
  - storage availability guards (SSR/browser checks),
  - simulated latency (`200 ms`) to mimic async persistence behavior.

### UML Class Diagram

```mermaid
classDiagram
    class IDatabase {
        <<interface>>
        +saveTask(task: ITask): Promise~void~
        +getTasks(): Promise~ITask[]~
        +updateTask(task: ITask): Promise~void~
    }

    class LocalStorageAdapter {
        -storageKey: string
        -simulateLatency(): Promise~void~
        +saveTask(task: ITask): Promise~void~
        +getTasks(): Promise~ITask[]~
        +updateTask(task: ITask): Promise~void~
    }

    class ITask {
        <<interface>>
    }

    IDatabase <|.. LocalStorageAdapter : implements
    LocalStorageAdapter --> ITask : persists
```

### Benefits

- Swappable persistence mechanism with no UI refactor.
- Local prototype remains zero-cost and simple to run.
- Clean migration path to cloud storage by adding another adapter.

### Trade-offs

- `localStorage` is browser-local and single-user.
- No built-in synchronization across devices.

### Alternative Solutions Considered

- **Direct localStorage calls in components**: Rejected due to tight coupling, repeated parsing logic, and reduced testability.
- **Remote API from day one**: Rejected for this scope because it adds infrastructure complexity and cost before validating architecture requirements.

## 3) Observer (Behavioral)

Location:

- src/patterns/observer/TaskEventManager.ts
- src/patterns/observer/observers.ts
- app/components/AgileFlowContext.tsx

### Problem Addressed

Single domain events (create/move task) must trigger multiple side effects (activity stream and toast notifications) without creating direct coupling between core logic and UI side effects.

### Implementation

- `TaskEventManager` acts as Subject with event-scoped subscriptions.
- Events in current scope:
  - `TASK_CREATED`
  - `TASK_MOVED`
- Subject API:
  - `subscribe(eventName, observer)`
  - `unsubscribe(eventName, observer)`
  - `notify(eventName, payload)`
- Concrete observers:
  - `ActivityLoggerObserver`
  - `ToastObserver`
- In the React context, bridging observers update state (`activities`, `toasts`) from event payloads while domain observers remain decoupled.

### UML Class Diagram

```mermaid
classDiagram
    class IObserver {
        <<interface>>
        +update(data: unknown): void
    }

    class TaskEventManager {
        -observersByEvent: Map~TaskEventName, Set~IObserver~~
        +subscribe(eventName: TaskEventName, observer: IObserver): void
        +unsubscribe(eventName: TaskEventName, observer: IObserver): void
        +notify(eventName: TaskEventName, data: TaskEventData): void
    }

    class ActivityLoggerObserver {
        -entries: string[]
        +update(data: unknown): void
        +getEntries(): string[]
    }

    class ToastObserver {
        -messages: string[]
        +update(data: unknown): void
        +getMessages(): string[]
    }

    class AgileFlowContext {
        +createTask(input): Promise~void~
        +moveTask(taskId, nextStatus): Promise~void~
        +setActivities(...)
        +setToasts(...)
    }

    IObserver <|.. ActivityLoggerObserver : implements
    IObserver <|.. ToastObserver : implements
    TaskEventManager --> IObserver : notifies
    AgileFlowContext --> TaskEventManager : publishes/subscribes
```

### Benefits

- Event-driven extension point for new side effects without changing core actions.
- Clear decoupling between task operations and UI feedback channels.
- Modular lifecycle management with explicit subscribe/unsubscribe.

### Trade-offs

- Added indirection compared to direct callbacks.
- Requires careful cleanup to prevent stale subscriptions.

### Alternative Solutions Considered

- **Prop Drilling + Direct Callbacks**: Rejected because callback chains increase coupling and make scaling side effects harder.
- **Global state side effects only**: Rejected because it centralizes concerns too aggressively and reduces modularity of reactions.

## Runtime Collaboration

1. `TaskForm` captures user input.
2. Context creates a domain task via `TaskFactory.createTask(...)`.
3. Context persists through `IDatabase` (`LocalStorageAdapter` implementation).
4. Context emits `TASK_CREATED` or `TASK_MOVED` through `TaskEventManager`.
5. Observers and bridge observers update activity history and toast notifications.

## Deployment and Cost Impact

- Hosting: Vercel Free tier.
- Persistence strategy: local adapter (`localStorage`).
- Current monthly infrastructure cost target: `0 USD`.

Scalability path:

- Add a cloud adapter implementing `IDatabase` while preserving current UI/domain orchestration.
