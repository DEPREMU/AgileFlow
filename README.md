# AgileFlow

AgileFlow is a Kanban board built with Next.js App Router, React, TypeScript, and Tailwind CSS for Software Architecture Unit 3 (Evidence 4).

The project demonstrates three required design patterns with UI integration:

- Factory Method
- Adapter
- Observer

Last updated: 2026-04-16

## Project Status

- UI and domain contracts are fully aligned.
- Task creation and movement are functional.
- Activity log and toast notifications are wired through observer events.
- Architecture page renders README.md and PATTERNS.md dynamically on the server.
- npm run lint and npm run build pass.

## Technical Stack

- Next.js 16.2.4
- React 19.2.4
- TypeScript strict mode
- Tailwind CSS 4
- react-markdown + remark-gfm
- ESLint 9 + eslint-config-next

## App Flow

1. The user opens /.
2. AgileFlowContext initializes LocalStorageAdapter and loads tasks.
3. TaskForm collects title, description, and type.
4. TaskFactory.createTask applies domain defaults.
5. Context persists changes through LocalStorageAdapter.
6. Context publishes TASK_CREATED or TASK_MOVED through TaskEventManager.
7. Observers update activity entries and toast messages in React state.

## Persistence

- Storage: browser localStorage.
- Contract: saveTask, getTasks, updateTask.
- Latency simulation: 200 ms.
- SSR-safe checks included in adapter.

## Events and Observers

- Events: TASK_CREATED, TASK_MOVED.
- Subject API: subscribe, unsubscribe, notify.
- Concrete observers:
  - ActivityLoggerObserver
  - ToastObserver
- React bridge observers inside context convert observer updates to UI state.

## Domain Summary

- TaskType: Bug | Feature | Epic
- TaskStatus: ToDo | InProgress | Done
- TaskPriority: High | Medium | Low

TaskFactory.createTask(title, description, type) defaults:

- Bug: High priority, Bug tag, metadata colorFlag red
- Feature: Medium priority
- Epic: Low priority, metadata iconFlag Epic
- Initial status: ToDo

## UI Components

- app/components/AgileFlowContext.tsx: global state and pattern orchestration.
- app/components/AgileFlowApp.tsx: dashboard shell.
- app/components/TaskForm.tsx: task creation form integrated with factory/context.
- app/components/KanbanBoard.tsx: columns by TaskStatus.
- app/components/TaskCard.tsx: metadata-driven card styles and move actions.
- app/components/ActivityLog.tsx: activity timeline and toast stack.

## Routes

- /: main dashboard.
- /architecture: server-rendered documentation page.

On /architecture, README.md and PATTERNS.md are read with fs/promises and rendered with react-markdown.

## Scripts

- npm run dev
- npm run lint
- npm run build
- npm run start

## Local Setup

Requirements:

- Node.js 20+
- npm 10+

Commands:

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
```

## Deployment and Cost

- Target hosting: Vercel Free tier.
- Persistence: localStorage via adapter.
- Estimated monthly cost: 0 USD.

## Current Limitations

- Single-user, browser-local data scope.
- No authentication.
- No real-time collaboration.
- API routes are scaffolded but not implemented as production handlers.

## Next Improvements

1. Add automated tests for Factory, Adapter, and Observer modules.
2. Implement a cloud adapter behind IDatabase for multi-device sync.
3. Add API layer and authentication for multi-user mode.
4. Add drag and drop interactions in the board.
