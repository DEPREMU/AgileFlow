import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/app/lib/server/auth";
import { getAllTasks, upsertTask } from "@/app/lib/server/taskStore";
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

function ensureAuthenticated(request: NextRequest): NextResponse | null {
  const userId = getAuthenticatedUser(request);
  if (!userId) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 },
    );
  }

  return null;
}

export async function GET(request: NextRequest) {
  const unauthorized = ensureAuthenticated(request);
  if (unauthorized) {
    return unauthorized;
  }

  return NextResponse.json({ tasks: getAllTasks() });
}

export async function POST(request: NextRequest) {
  const unauthorized = ensureAuthenticated(request);
  if (unauthorized) {
    return unauthorized;
  }

  const body = await request.json();
  const task = parseTask(body);

  if (!task) {
    return NextResponse.json(
      { error: "Invalid task payload" },
      { status: 400 },
    );
  }

  const savedTask = upsertTask(task);
  return NextResponse.json({ task: savedTask }, { status: 201 });
}
