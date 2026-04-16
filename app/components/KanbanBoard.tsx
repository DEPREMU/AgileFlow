"use client";

import { FormEvent, useMemo, useState } from "react";
import { useAgileFlow } from "@/app/components/AgileFlowContext";
import { ITask, TaskStatus, TaskType } from "@/src/patterns";

interface ColumnDefinition {
  id: TaskStatus;
  label: string;
}

const COLUMNS: ColumnDefinition[] = [
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "done", label: "Done" },
];

const typeOptions: Array<{ value: TaskType; label: string }> = [
  { value: "bug", label: "Bug" },
  { value: "feature", label: "Feature" },
  { value: "epic", label: "Epic" },
];

function getTypeBadgeClasses(taskType: TaskType): string {
  if (taskType === "bug") {
    return "bg-rose-100 text-rose-700";
  }

  if (taskType === "epic") {
    return "bg-amber-100 text-amber-700";
  }

  return "bg-sky-100 text-sky-700";
}

function getPriorityClasses(priority: "high" | "medium" | "low"): string {
  if (priority === "high") {
    return "border-rose-200 text-rose-700";
  }

  if (priority === "low") {
    return "border-zinc-200 text-zinc-600";
  }

  return "border-sky-200 text-sky-700";
}

function TaskCard({ task, onMove }: { task: ITask; onMove: (id: string, next: TaskStatus) => void }) {
  return (
    <article className="rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className={`rounded-full px-2 py-1 text-xs font-semibold uppercase ${getTypeBadgeClasses(task.type)}`}>
          {task.type}
        </span>
        <span className={`rounded-full border px-2 py-1 text-xs font-semibold uppercase ${getPriorityClasses(task.priority)}`}>
          {task.priority}
        </span>
      </div>

      <h3 className="text-base font-semibold text-zinc-900">{task.title}</h3>
      <p className="mt-2 line-clamp-3 text-sm text-zinc-600">{task.description || "No description"}</p>

      <div className="mt-4 flex items-center gap-2">
        {task.status !== "todo" ? (
          <button
            type="button"
            onClick={() => onMove(task.id, task.status === "done" ? "in_progress" : "todo")}
            className="rounded-lg border border-zinc-300 px-2 py-1 text-xs font-semibold text-zinc-700 hover:bg-zinc-100"
          >
            Move Left
          </button>
        ) : null}

        {task.status !== "done" ? (
          <button
            type="button"
            onClick={() => onMove(task.id, task.status === "todo" ? "in_progress" : "done")}
            className="rounded-lg bg-zinc-900 px-2 py-1 text-xs font-semibold text-white hover:bg-zinc-700"
          >
            Move Right
          </button>
        ) : null}
      </div>
    </article>
  );
}

export function KanbanBoard() {
  const { tasks, createTask, moveTask, isReady } = useAgileFlow();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<TaskType>("feature");
  const [isCreating, setIsCreating] = useState(false);

  const groupedTasks = useMemo(() => {
    return {
      todo: tasks.filter((task) => task.status === "todo"),
      in_progress: tasks.filter((task) => task.status === "in_progress"),
      done: tasks.filter((task) => task.status === "done"),
    };
  }, [tasks]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim()) {
      return;
    }

    setIsCreating(true);
    try {
      await createTask({ title, description, type });
      setTitle("");
      setDescription("");
      setType("feature");
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <section className="flex-1 space-y-5">
      <form onSubmit={handleSubmit} className="rounded-3xl border border-zinc-200 bg-white/90 p-5 shadow-sm backdrop-blur">
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Task title"
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2"
            required
          />
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Task description"
            className="rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2"
          />
          <div className="flex gap-2">
            <select
              value={type}
              onChange={(event) => setType(event.target.value as TaskType)}
              className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2"
            >
              {typeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={isCreating}
              className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
            >
              {isCreating ? "Creating..." : "Add Task"}
            </button>
          </div>
        </div>
      </form>

      {!isReady ? <p className="text-sm text-zinc-600">Loading tasks...</p> : null}

      <div className="grid gap-4 xl:grid-cols-3">
        {COLUMNS.map((column) => (
          <section key={column.id} className="rounded-3xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur">
            <header className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-900">{column.label}</h2>
              <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-600">
                {groupedTasks[column.id].length}
              </span>
            </header>

            <div className="space-y-3">
              {groupedTasks[column.id].length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">No tasks</p>
              ) : (
                groupedTasks[column.id].map((task) => (
                  <TaskCard key={task.id} task={task} onMove={moveTask} />
                ))
              )}
            </div>
          </section>
        ))}
      </div>
    </section>
  );
}