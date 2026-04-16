# AgileFlow

AgileFlow is a production-ready Kanban board built with Next.js App Router, React, and TypeScript for Software Architecture Unit 3 (Evidence 4).

The solution implements and integrates three required design patterns:

- Factory Method
- Adapter
- Observer

Last updated: 2026-04-16

## Project Status

- Application status: **100% functional and production-ready**.
- Deployment status: **deployed on Vercel**.
- Production URL: https://agile-flow-three.vercel.app/
- Quality gates: `npm run lint` and `npm run build` pass.
- Architecture documentation is rendered on `/architecture` from `README.md` and `PATTERNS.md`.

## Technical Stack

- Next.js 16.2.4
- React 19.2.4
- TypeScript (strict mode)
- Tailwind CSS 4
- react-markdown + remark-gfm
- ESLint 9 + eslint-config-next

## Architecture Overview

AgileFlow separates concerns into clear layers:

- Presentation layer: React components in `app/components`.
- Application orchestration: `AgileFlowContext` coordinates use cases.
- Domain creation rules: `TaskFactory`.
- Persistence abstraction: `IDatabase` + `LocalStorageAdapter`.
- Event-driven side effects: `TaskEventManager` + observers.

This structure supports maintainability, testability, and future scaling.

## End-to-End App Flow

1. The user accesses `/` and the context loads persisted tasks.
2. `TaskForm` collects title, description, and task type.
3. `TaskFactory.createTask(...)` applies domain defaults.
4. `LocalStorageAdapter` persists created or updated tasks.
5. `TaskEventManager` emits `TASK_CREATED` or `TASK_MOVED`.
6. Observers update activity history and toast notifications.
7. `KanbanBoard` and `ActivityLog` re-render with updated state.

## Persistence Model

- Current adapter: browser `localStorage`.
- Contract: `saveTask`, `getTasks`, `updateTask`.
- Simulated latency: `200 ms`.
- SSR-safe checks included for browser-only APIs.

## Observer Event Model

- Events: `TASK_CREATED`, `TASK_MOVED`.
- Subject API: `subscribe`, `unsubscribe`, `notify`.
- Concrete observers:
  - `ActivityLoggerObserver`
  - `ToastObserver`
- React bridge observers in context map event payloads into UI state updates.

## Domain Rules Summary

- `TaskType`: `Bug | Feature | Epic`
- `TaskStatus`: `ToDo | InProgress | Done`
- `TaskPriority`: `High | Medium | Low`

`TaskFactory.createTask(title, description, type)` applies:

- `Bug`: high priority, bug tag, red flag metadata.
- `Feature`: medium priority.
- `Epic`: low priority, Epic icon metadata.
- Initial status: `ToDo`.

## Main Components

- `app/components/AgileFlowContext.tsx`: application state and pattern orchestration.
- `app/components/AgileFlowApp.tsx`: dashboard shell.
- `app/components/TaskForm.tsx`: task creation UI.
- `app/components/KanbanBoard.tsx`: status-column board.
- `app/components/TaskCard.tsx`: card rendering and move actions.
- `app/components/ActivityLog.tsx`: activity timeline and toast stack.

## Routes

- `/`: AgileFlow dashboard.
- `/architecture`: server-rendered architecture documentation.

On `/architecture`, `README.md` and `PATTERNS.md` are loaded with `fs/promises` and rendered through `react-markdown`.

## Scripts

- `npm run dev`
- `npm run lint`
- `npm run build`
- `npm run start`

## Local Setup

Requirements:

- Node.js 20+
- npm 10+

Run locally:

```bash
npm install
npm run dev
```

Validation:

```bash
npm run lint
npm run build
```

## Deployment

- Platform: Vercel (Free tier).
- Production URL: https://agile-flow-three.vercel.app/
- Persistence strategy: local adapter for zero-cost operation.
- Estimated monthly infrastructure cost: `0 USD`.

## Scope and Design Decisions

This release is production-ready for its defined academic scope. Deliberate scope decisions include:

- Single-user local persistence for low operational complexity.
- No authentication in this phase to prioritize architecture pattern clarity.
- No real-time collaboration in this phase.

These decisions are non-blocking for the current deployment and are compatible with future expansion through existing abstractions.

## Future Enhancements

1. Add automated tests for Factory, Adapter, and Observer modules.
2. Implement a cloud-backed adapter behind `IDatabase`.
3. Add API/auth layers for multi-user collaboration.
4. Add drag-and-drop interactions in the Kanban board.
