"use client";

import { FormEvent, useState } from "react";
import {
  CreateTaskInput,
  useAgileFlow,
} from "@/app/components/AgileFlowContext";
import { TaskType } from "@/src/patterns";

const TYPE_OPTIONS: Array<{ value: TaskType; label: string }> = [
  { value: "Bug", label: "Bug" },
  { value: "Feature", label: "Feature" },
  { value: "Epic", label: "Epic" },
];

export function TaskForm() {
  const { createTask } = useAgileFlow();
  const [input, setInput] = useState<CreateTaskInput>({
    title: "",
    description: "",
    type: "Feature",
  });
  const [isCreating, setIsCreating] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!input.title.trim()) {
      return;
    }

    setIsCreating(true);
    try {
      await createTask(input);
      setInput({ title: "", description: "", type: "Feature" });
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-zinc-200 bg-white/90 p-5 shadow-sm backdrop-blur"
    >
      <div className="grid gap-3 md:grid-cols-4">
        <input
          value={input.title}
          onChange={(event) =>
            setInput((current) => ({ ...current, title: event.target.value }))
          }
          placeholder="Task title"
          className="rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2"
          required
        />
        <input
          value={input.description}
          onChange={(event) =>
            setInput((current) => ({
              ...current,
              description: event.target.value,
            }))
          }
          placeholder="Task description"
          className="rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2 md:col-span-2"
        />
        <div className="flex gap-2">
          <select
            value={input.type}
            onChange={(event) =>
              setInput((current) => ({
                ...current,
                type: event.target.value as TaskType,
              }))
            }
            className="flex-1 rounded-xl border border-zinc-300 px-3 py-2 text-sm text-zinc-900 outline-none ring-orange-300 focus:ring-2"
          >
            {TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={isCreating}
            className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {isCreating ? "Creating..." : "Add Task"}
          </button>
        </div>
      </div>
    </form>
  );
}
