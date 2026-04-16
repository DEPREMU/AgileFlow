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
- Quality gates: `npm run lint`, `npm run test`, and `npm run build` pass.
- Architecture documentation is rendered on `/architecture` from `README.md` and `PATTERNS.md`.
- Future Enhancements from the previous release are now implemented in this release.

## Technical Stack

- Next.js 16.2.4
- React 19.2.4
- TypeScript (strict mode)
- Tailwind CSS 4
- react-markdown + remark-gfm
- ESLint 9 + eslint-config-next
- Vitest + jsdom (automated tests)

## Architecture Overview

AgileFlow separates concerns into clear layers:

- Presentation layer: React components in `app/components`.
- Application orchestration: `AgileFlowContext` coordinates use cases.
- Domain creation rules: `TaskFactory`.
- Persistence abstraction: `IDatabase` with `LocalStorageAdapter` and `CloudApiAdapter`.
- API/Auth collaboration layer: Next.js Route Handlers under `app/api` with session cookie auth.
- Event-driven side effects: `TaskEventManager` + observers.
- Interaction layer: native drag-and-drop in `KanbanBoard` and `TaskCard`.

This structure supports maintainability, testability, and future scaling.

## End-to-End App Flow

1. The user accesses `/` and the context restores session from `/api/auth/session`.
2. `TaskForm` collects title, description, and task type.
3. `TaskFactory.createTask(...)` applies domain defaults.
4. Persistence runs through `IDatabase`: local (`LocalStorageAdapter`) or cloud (`CloudApiAdapter` -> `/api/tasks`).
5. `TaskEventManager` emits `TASK_CREATED` or `TASK_MOVED`.
6. Observers update activity history and toast notifications.
7. `KanbanBoard` updates state via buttons or drag-and-drop and `ActivityLog` re-renders.

## Persistence Model

- Adapters:
  - `LocalStorageAdapter`: browser `localStorage`.
  - `CloudApiAdapter`: authenticated API calls to `/api/tasks` and `/api/tasks/[id]`.
- Contract: `saveTask`, `getTasks`, `updateTask`.
- Simulated latency: `200 ms`.
- SSR-safe checks included for browser-only APIs.
- Cloud store behavior: shared in-memory store on server process for collaborative board state.

## API and Authentication Layer

- `GET /api/auth/session`: returns current auth session.
- `POST /api/auth/session`: starts session for a user id (cookie-based).
- `DELETE /api/auth/session`: closes session.
- `GET /api/tasks`: reads collaborative tasks (auth required).
- `POST /api/tasks`: creates task in collaborative store (auth required).
- `PUT /api/tasks/[id]`: updates task by id (auth required).

Auth model in this release is a lightweight session cookie flow suitable for academic scope and adapter demonstration.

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
- `app/api/auth/session/route.ts`: session auth endpoints.
- `app/api/tasks/route.ts` and `app/api/tasks/[id]/route.ts`: cloud task APIs.
- `app/lib/server/taskStore.ts`: collaborative in-memory server store.
- `src/patterns/adapter/CloudApiAdapter.ts`: cloud-backed adapter implementation.

## Routes

- `/`: AgileFlow dashboard.
- `/architecture`: server-rendered architecture documentation.
- `/api/auth/session`: auth session route.
- `/api/tasks`: tasks collection route.
- `/api/tasks/[id]`: single-task update route.

On `/architecture`, `README.md` and `PATTERNS.md` are loaded with `fs/promises` and rendered through `react-markdown`.

## Scripts

- `npm run dev`
- `npm run lint`
- `npm run test`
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
npm run test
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

## Implemented Enhancements (This Release)

1. Added automated tests for Factory, Adapter, and Observer modules using Vitest.
2. Implemented a cloud-backed adapter (`CloudApiAdapter`) behind `IDatabase`.
3. Added API/auth layers for multi-user collaboration through cookie-based session routes.
4. Added drag-and-drop interactions in the Kanban board while preserving button-based movement.

## Next Possible Enhancements

1. Persist collaborative cloud data in a managed external store (for example Vercel KV or database) to survive server restarts.
2. Add role-based authorization (owner/member/viewer) and protected actions.
3. Add real-time sync (WebSocket/SSE) for instant cross-user updates.
4. Add integration tests for API routes and end-to-end board interactions.
