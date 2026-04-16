# AgileFlow

AgileFlow is a production-ready Agile Kanban Board built with Next.js (App Router), TypeScript, and Tailwind CSS for a Software Architecture university assignment (Evidence 4).

The application demonstrates clean architecture decisions with three mandatory design patterns:

- Factory Method
- Adapter
- Observer

It is designed to run on Vercel Free Tier with a current infrastructure cost of 0 USD/month.

## Project Goals

- Provide a functional Kanban experience with a clean, modern UI.
- Keep business logic decoupled from UI and storage concerns.
- Make future migration from local storage to cloud storage straightforward.
- Meet architecture documentation requirements for academic evaluation.

## Main Features

### Kanban Board

- Three columns: To Do, In Progress, Done.
- Create tasks with:
	- Title
	- Description
	- Task type (Bug, Feature, Epic)
- Move tasks across columns with action buttons.

### Typed Task Creation (Factory)

- Different task types receive different defaults automatically:
	- Bug: high priority, red tag, high-priority flag.
	- Feature: medium priority, neutral behavior.
	- Epic: epic-specific icon/metadata defaults.

### Persistence Layer (Adapter)

- The app writes and reads tasks through an `IDatabase` contract.
- Current implementation uses browser localStorage with async behavior.
- Business logic does not depend directly on browser APIs.

### Event System (Observer)

- Task events are broadcast through a subject (`TaskEventManager`).
- Independent observers react to the same event stream:
	- Activity log updates
	- UI reaction hook
	- Toast notifications

### System Architecture & Cost Page

- Dedicated route: `/architecture`
- Explains:
	- Pattern usage
	- Deployment model
	- Cost constraints and budget alignment

## Tech Stack

- Next.js 16.2.4 (App Router)
- React 19.2.4
- TypeScript (strict mode)
- Tailwind CSS 4
- ESLint 9 + eslint-config-next

## Folder Structure

```text
.
├── app
│   ├── architecture
│   │   └── page.tsx
│   ├── components
│   │   ├── ActivityLog.tsx
│   │   ├── AgileFlowApp.tsx
│   │   ├── AgileFlowContext.tsx
│   │   └── KanbanBoard.tsx
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── src
│   └── patterns
│       ├── adapter
│       │   ├── IDatabase.ts
│       │   └── LocalStorageAdapter.ts
│       ├── factory
│       │   └── TaskFactory.ts
│       ├── observer
│       │   ├── observers.ts
│       │   └── TaskEventManager.ts
│       ├── index.ts
│       └── types.ts
├── PATTERNS.md
└── README.md
```

## Architecture Overview

### 1. Factory Method

- Location: `src/patterns/factory/TaskFactory.ts`
- Responsibility: creates typed task objects and applies default values.
- Benefit: avoids creation conditionals spread across UI components.

### 2. Adapter

- Location:
	- `src/patterns/adapter/IDatabase.ts`
	- `src/patterns/adapter/LocalStorageAdapter.ts`
- Responsibility: provides a storage abstraction for save/get/update operations.
- Benefit: allows changing storage backend without rewriting board logic.

### 3. Observer

- Location:
	- `src/patterns/observer/TaskEventManager.ts`
	- `src/patterns/observer/observers.ts`
- Responsibility: publishes task lifecycle events to registered observers.
- Benefit: keeps side effects modular and decoupled.

For a deeper explanation of trade-offs and decisions, see `PATTERNS.md`.

## Data Flow

1. User submits task form in Kanban UI.
2. `TaskFactory` creates a strongly typed task object.
3. Context updates in-memory state and persists via `IDatabase`.
4. `TaskEventManager` publishes `task_created` or `task_moved`.
5. Observers update activity log, toast messages, and UI reaction hooks.

## Routes

- `/` main AgileFlow board
- `/architecture` system architecture and cost analysis

## Running the Project Locally

### Requirements

- Node.js 20+
- npm 10+

### Install dependencies

```bash
npm install
```

### Start development server

```bash
npm run dev
```

Open http://localhost:3000

## Quality Checks

```bash
npm run lint
npm run build
```

`npm run build` validates TypeScript and production readiness for Vercel.

## Production Start (Local)

```bash
npm run start
```

## Deployment on Vercel

The project is deploy-ready with default Next.js configuration.

### Recommended steps

1. Push repository to GitHub.
2. Import project in Vercel.
3. Keep framework preset as Next.js.
4. Deploy without additional environment variables for the current localStorage mode.

## Cost Model

Current prototype cost profile:

- Hosting: Vercel Free Tier
- Storage: Browser localStorage
- External DB: none
- Estimated monthly infrastructure cost: 0 USD

Budget compliance target (assignment): 0 to 75 USD/month.

## Limitations (Current Scope)

- Single-user experience (browser-scoped data).
- No real-time multi-user collaboration.
- No authentication/authorization layer.
- localStorage persistence is device/browser specific.

## Future Enhancements

- Add drag-and-drop between columns.
- Add cloud persistence adapter (for example, Vercel KV) implementing `IDatabase`.
- Add user accounts and role permissions.
- Add filtering, search, and due dates.
- Add unit tests for factory and observer flows.

## Scripts

- `npm run dev` start development server
- `npm run build` production build
- `npm run start` run production build
- `npm run lint` run lint checks

## Academic Context

This repository is intended to satisfy Unit 3 Evidence 4 for a Software Architecture course by demonstrating:

- practical use of creational, structural, and behavioral patterns,
- architectural decoupling and extensibility,
- deployment feasibility under strict budget constraints.
