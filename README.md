# AgileFlow

AgileFlow is a production-ready Kanban board built with Next.js App Router, strict TypeScript, and Tailwind CSS.

## Core Features

- Three-column board: To Do, In Progress, Done.
- Create tasks with title, description, and type (Bug, Feature, Epic).
- Move tasks between columns.
- Live Activity Log sidebar for task creation and movement events.
- Toast notifications for task lifecycle events.
- Dedicated system architecture and cost page at /architecture.

## Architecture Patterns

- Factory Method: src/patterns/factory/TaskFactory.ts
- Adapter: src/patterns/adapter/IDatabase.ts + src/patterns/adapter/LocalStorageAdapter.ts
- Observer: src/patterns/observer/TaskEventManager.ts + src/patterns/observer/observers.ts

Read PATTERNS.md for full explanation, trade-offs, and benefits.

## Run Locally

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Build for Production

```bash
npm run lint
npm run build
npm run start
```

## Cost Model

- Hosting: Vercel Free tier
- Persistence: browser localStorage through Adapter pattern
- Monthly runtime cost for this prototype: 0 USD

## Deployment

This project is ready to deploy to Vercel with default Next.js settings.
