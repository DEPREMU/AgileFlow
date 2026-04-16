"use client";

import { DragEvent, useMemo, useState } from "react";
import { useAgileFlow } from "@/app/components/AgileFlowContext";
import { TaskStatus } from "@/src/patterns";
import { TaskCard } from "@/app/components/TaskCard";
import { TaskForm } from "@/app/components/TaskForm";

interface ColumnDefinition {
  id: TaskStatus;
  label: string;
}

const COLUMNS: ColumnDefinition[] = [
  { id: "ToDo", label: "To Do" },
  { id: "InProgress", label: "In Progress" },
  { id: "Done", label: "Done" },
];

export function KanbanBoard() {
  const { tasks, moveTask, isReady } = useAgileFlow();
  const [activeDropZone, setActiveDropZone] = useState<TaskStatus | null>(null);

  const groupedTasks = useMemo(() => {
    return {
      ToDo: tasks.filter((task) => task.status === "ToDo"),
      InProgress: tasks.filter((task) => task.status === "InProgress"),
      Done: tasks.filter((task) => task.status === "Done"),
    };
  }, [tasks]);

  const handleDragOver = (
    event: DragEvent<HTMLElement>,
    column: TaskStatus,
  ) => {
    event.preventDefault();
    if (activeDropZone !== column) {
      setActiveDropZone(column);
    }
  };

  const handleDrop = (event: DragEvent<HTMLElement>, column: TaskStatus) => {
    event.preventDefault();
    setActiveDropZone(null);

    const taskId = event.dataTransfer.getData("text/plain");
    if (!taskId) {
      return;
    }

    void moveTask(taskId, column);
  };

  const handleDragLeaveBoard = (event: DragEvent<HTMLElement>) => {
    const nextTarget = event.relatedTarget;
    if (
      !(nextTarget instanceof Node) ||
      !event.currentTarget.contains(nextTarget)
    ) {
      setActiveDropZone(null);
    }
  };

  return (
    <section className="flex-1 space-y-5">
      <TaskForm />

      {!isReady ? (
        <div className="grid gap-4 xl:grid-cols-3">
          {COLUMNS.map((column) => (
            <section
              key={column.id}
              className="rounded-3xl border border-zinc-200 bg-white/80 p-4 shadow-sm backdrop-blur"
            >
              <header className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-zinc-900">
                  {column.label}
                </h2>
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-600">
                  ...
                </span>
              </header>
              <div className="space-y-3">
                <div className="h-28 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100" />
                <div className="h-24 animate-pulse rounded-xl border border-zinc-200 bg-zinc-100" />
              </div>
            </section>
          ))}
        </div>
      ) : null}

      <div className={`grid gap-4 xl:grid-cols-3 ${!isReady ? "hidden" : ""}`}>
        {COLUMNS.map((column) => (
          <section
            key={column.id}
            onDragOver={(event) => handleDragOver(event, column.id)}
            onDrop={(event) => handleDrop(event, column.id)}
            onDragLeave={handleDragLeaveBoard}
            className={`rounded-3xl border bg-white/80 p-4 shadow-sm backdrop-blur transition-colors ${
              activeDropZone === column.id
                ? "border-orange-400 ring-2 ring-orange-200"
                : "border-zinc-200"
            }`}
          >
            <header className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-zinc-900">
                {column.label}
              </h2>
              <span className="rounded-full bg-zinc-100 px-2 py-1 text-xs font-semibold text-zinc-600">
                {groupedTasks[column.id].length}
              </span>
            </header>

            <div className="space-y-3">
              {groupedTasks[column.id].length === 0 ? (
                <p className="rounded-xl border border-dashed border-zinc-300 p-4 text-sm text-zinc-500">
                  No tasks
                </p>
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
