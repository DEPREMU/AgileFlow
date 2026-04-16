# AgileFlow

AgileFlow is a Kanban application built with Next.js (App Router), TypeScript, and Tailwind CSS for a Software Architecture academic assignment (Unit 3, Evidence 4).

The main goal of the project is to demonstrate architectural decoupling using three mandatory design patterns:

- Factory Method
- Adapter
- Observer

## Project Status

### Current functional state

- The base board UI exists and allows creating/moving tasks from client components.
- The domain in src/patterns was recently migrated to new typed contracts (TaskType/TaskStatus/events in the required evaluation format).
- There is currently a temporary mismatch between UI and domain, so npm run build fails until app/components is fully aligned with the new contracts.

### Current build error

In the most recent validation, the build fails because app/components/AgileFlowContext.tsx imports UIUpdateObserver, an export that no longer exists in src/patterns/observer/observers.ts.

## Architectural Goals

- Separate business logic from the UI layer.
- Encapsulate persistence to migrate from localStorage to another backend without rewriting task logic.
- Publish domain events for side effects (activity, notifications) without direct coupling.
- Keep monthly operational cost at 0 USD during the prototype phase.

## Tech Stack

- Next.js 16.2.4
- React 19.2.4
- TypeScript (strict mode)
- Tailwind CSS 4
- ESLint 9 + eslint-config-next

## How The App Works

## 1) Main Flow

1. The user opens the main route /.
2. KanbanBoard renders the form and columns.
3. AgileFlowContext centralizes task state, activity log, and toasts.
4. On task creation, the Factory generates a typed ITask entity with defaults.
5. The task is persisted through an Adapter (LocalStorageAdapter) using the IDatabase contract.
6. Domain events are emitted through TaskEventManager.
7. Observers react to events and update logging/notifications.

## 2) Persistence

- Current implementation: browser localStorage.
- Contract: saveTask, getTasks, updateTask.
- All adapter methods are async.
- Includes SSR guards to avoid server-side rendering crashes.
- Simulates 200 ms latency to mimic a real backend.

## 3) Domain Events

- Supported event names: TASK_CREATED and TASK_MOVED.
- TaskEventManager exposes subscribe, unsubscribe, and notify by event name.
- ActivityLoggerObserver and ToastObserver are dummy implementations decoupled from final UI wiring.

## Domain Model (src/patterns)

### Core types

- TaskType: Bug | Feature | Epic
- TaskStatus: ToDo | InProgress | Done
- TaskPriority: High | Medium | Low

### ITask

- id
- title
- description
- status
- type
- priority
- tags
- optional metadata (flags such as color/icon)

### Factory Method Rules

TaskFactory.createTask(title, description, type) applies these defaults:

- Bug: priority High, tags include Bug, metadata colorFlag red
- Feature: priority Medium
- Epic: priority Low, metadata iconFlag Epic
- default status: ToDo
- unique id with crypto.randomUUID() or fallback

## Implemented Patterns

### Factory Method (Creational)

- Location: src/patterns/factory/TaskFactory.ts
- Benefit: avoids scattered task-creation conditionals in UI components.

### Adapter (Structural)

- Location:
  - src/patterns/adapter/IDatabase.ts
  - src/patterns/adapter/LocalStorageAdapter.ts
- Benefit: decouples domain logic from concrete storage details.

### Observer (Behavioral)

- Location:
  - src/patterns/observer/TaskEventManager.ts
  - src/patterns/observer/observers.ts
- Benefit: separates side effects from the core task flow.

For design trade-offs and detailed rationale, see PATTERNS.md.

## Repository Structure

```text
.
|- app/
|  |- architecture/page.tsx
|  |- components/
|  |  |- ActivityLog.tsx
|  |  |- AgileFlowApp.tsx
|  |  |- AgileFlowContext.tsx
|  |  |- KanbanBoard.tsx
|  |- api/
|  |  |- tasks/                 (folder scaffolded, handlers not implemented)
|  |- lib/
|  |  |- patterns/              (reserved directory)
|  |  |- server/                (reserved directory)
|  |- globals.css
|  |- layout.tsx
|  |- page.tsx
|- public/
|- src/
|  |- patterns/
|  |  |- adapter/
|  |  |  |- IDatabase.ts
|  |  |  |- LocalStorageAdapter.ts
|  |  |- factory/
|  |  |  |- TaskFactory.ts
|  |  |- observer/
|  |  |  |- observers.ts
|  |  |  |- TaskEventManager.ts
|  |  |- index.ts
|  |  |- types.ts
|- AGENTS.md
|- CLAUDE.md
|- PATTERNS.md
|- README.md
```

## Routes

- /: main Kanban board
- /architecture: architecture and cost page

## Scripts

- npm run dev: starts development server
- npm run build: production build
- npm run start: runs generated production build
- npm run lint: ESLint validation

## Local Run

### Requirements

- Node.js 20+
- npm 10+

### Install

```bash
npm install
```

### Development

```bash
npm run dev
```

Open http://localhost:3000

### Quality and Validation

```bash
npm run lint
npm run build
```

Note: in the current repository state, npm run build fails due to integration mismatch between app/components and the new contracts in src/patterns.

## Deployment

The project is intended to be deployed on Vercel Free tier.

Recommended steps:

1. Push repository to GitHub.
2. Import project in Vercel.
3. Use the default Next.js preset.
4. Complete UI-domain alignment first so build passes before production promotion.

## Cost Model

- Hosting: Vercel Free
- Persistence: browser localStorage
- Managed database: not required in this prototype
- Current estimated monthly cost: 0 USD

## Current Limitations

- Single-user experience (local storage per browser/device).
- No authentication/authorization.
- No real-time collaboration.
- No production API handlers implemented yet in app/api/tasks.

## Recommended Roadmap

1. Align app/components with the new contracts in src/patterns.
2. Reintroduce or adapt a UI observer if dedicated visual reaction is required.
3. Implement handlers in app/api/tasks for a real server layer.
4. Add unit tests for Factory, Adapter, and Observer.
5. Add persistence migration toward a cloud adapter (for example Vercel KV).

## Academic Context

This repository is designed to demonstrate:

- practical use of creational, structural, and behavioral patterns,
- separation of concerns and extensibility,
- operational feasibility under budget constraints.
