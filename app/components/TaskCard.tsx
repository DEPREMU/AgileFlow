"use client";

import { ITask, TaskStatus } from "@/src/patterns";

interface TaskCardProps {
  task: ITask;
  onMove: (id: string, next: TaskStatus) => Promise<void>;
}

function getTypeBadgeClasses(task: ITask): string {
  if (task.type === "Bug") {
    return "bg-rose-100 text-rose-700";
  }

  if (task.type === "Epic") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-sky-100 text-sky-700";
}

function getCardBorder(task: ITask): string {
  if (task.metadata?.colorFlag === "red") {
    return "border-rose-300";
  }

  return "border-zinc-200";
}

function getPriorityClasses(priority: ITask["priority"]): string {
  if (priority === "High") {
    return "border-rose-200 text-rose-700";
  }

  if (priority === "Low") {
    return "border-zinc-200 text-zinc-600";
  }

  return "border-sky-200 text-sky-700";
}

function getPreviousStatus(status: TaskStatus): TaskStatus | null {
  if (status === "InProgress") {
    return "ToDo";
  }

  if (status === "Done") {
    return "InProgress";
  }

  return null;
}

function getNextStatus(status: TaskStatus): TaskStatus | null {
  if (status === "ToDo") {
    return "InProgress";
  }

  if (status === "InProgress") {
    return "Done";
  }

  return null;
}

export function TaskCard({ task, onMove }: TaskCardProps) {
  const canMoveLeft = getPreviousStatus(task.status);
  const canMoveRight = getNextStatus(task.status);

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.setData("text/plain", task.id);
        event.dataTransfer.effectAllowed = "move";
      }}
      className={`cursor-grab rounded-2xl border bg-white p-4 shadow-sm transition hover:shadow-md active:cursor-grabbing ${getCardBorder(task)}`}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <span
          className={`rounded-full px-2 py-1 text-xs font-semibold uppercase ${getTypeBadgeClasses(task)}`}
        >
          {task.type}
        </span>
        <span
          className={`rounded-full border px-2 py-1 text-xs font-semibold uppercase ${getPriorityClasses(task.priority)}`}
        >
          {task.priority}
        </span>
      </div>

      <h3 className="text-base font-semibold text-zinc-900">
        {task.metadata?.iconFlag === "Epic" ? "[EPIC] " : ""}
        {task.title}
      </h3>
      <p className="mt-2 line-clamp-3 text-sm text-zinc-600">
        {task.description || "No description"}
      </p>

      <div className="mt-4 flex items-center gap-2">
        {canMoveLeft ? (
          <button
            type="button"
            onClick={() => onMove(task.id, canMoveLeft)}
            className="rounded-lg border border-zinc-300 px-2 py-1 text-xs font-semibold text-zinc-700 transition hover:bg-zinc-100"
          >
            Move Left
          </button>
        ) : null}

        {canMoveRight ? (
          <button
            type="button"
            onClick={() => onMove(task.id, canMoveRight)}
            className="rounded-lg bg-zinc-900 px-2 py-1 text-xs font-semibold text-white transition hover:bg-zinc-700"
          >
            Move Right
          </button>
        ) : null}
      </div>
    </article>
  );
}
