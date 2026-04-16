import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/app/lib/server/auth";
import { replaceTask } from "@/app/lib/server/taskStore";
import {
  ITask,
  TaskPriority,
  TaskStatus,
  TaskType,
} from "@/src/patterns/types";

function isTaskType(value: unknown): value is TaskType {
  return value === "Bug" || value === "Feature" || value === "Epic";
}

function isTaskStatus(value: unknown): value is TaskStatus {
  return value === "ToDo" || value === "InProgress" || value === "Done";
}

function isTaskPriority(value: unknown): value is TaskPriority {
  return value === "High" || value === "Medium" || value === "Low";
}

function parseTask(value: unknown): ITask | null {
  if (typeof value !== "object" || value === null) {
    return null;
  }

  const raw = value as Partial<ITask>;
  if (
    typeof raw.id !== "string" ||
    typeof raw.title !== "string" ||
    typeof raw.description !== "string" ||
    !isTaskType(raw.type) ||
    !isTaskStatus(raw.status) ||
    !isTaskPriority(raw.priority) ||
    !Array.isArray(raw.tags)
  ) {
    return null;
  }

  return {
    id: raw.id,
    title: raw.title,
    description: raw.description,
    type: raw.type,
    status: raw.status,
    priority: raw.priority,
    tags: raw.tags.filter((tag): tag is string => typeof tag === "string"),
    metadata: raw.metadata,
  };
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const userId = getAuthenticatedUser(request);
  if (!userId) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  const { id } = await params;
  const body = await request.json();
  const task = parseTask(body);

  if (!task || task.id !== id) {
    return NextResponse.json(
      { error: "Invalid task payload" },
      { status: 400 },
    );
  }

  const updatedTask = replaceTask(id, task);
  if (!updatedTask) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  return NextResponse.json({ task: updatedTask });
}
