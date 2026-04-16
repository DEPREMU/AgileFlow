import { IDatabase } from "@/src/patterns/adapter/IDatabase";
import { ITask } from "@/src/patterns/types";

/**
 * Cloud-backed adapter that persists tasks through authenticated API routes.
 */
export class CloudApiAdapter implements IDatabase {
  async saveTask(task: ITask): Promise<void> {
    const response = await fetch("/api/tasks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(task),
    });

    if (!response.ok) {
      throw new Error("Failed to save task in cloud adapter");
    }
  }

  async getTasks(): Promise<ITask[]> {
    const response = await fetch("/api/tasks", {
      method: "GET",
      credentials: "include",
    });

    if (!response.ok) {
      throw new Error("Failed to fetch tasks from cloud adapter");
    }

    const payload = (await response.json()) as { tasks?: ITask[] };
    return Array.isArray(payload.tasks) ? payload.tasks : [];
  }

  async updateTask(task: ITask): Promise<void> {
    const response = await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(task),
    });

    if (!response.ok) {
      throw new Error("Failed to update task in cloud adapter");
    }
  }
}
