import { ITask, TaskType } from "@/src/patterns/types";

/**
 * Factory Method pattern implementation.
 *
 * Centralizes task construction so UI/components never need branching logic
 * for default values based on task type.
 */
export class TaskFactory {
  static createTask(title: string, description: string, type: TaskType): ITask {
    const normalizedTitle = title.trim();
    const normalizedDescription = description.trim();

    const baseTask: ITask = {
      id: TaskFactory.generateId(),
      title: normalizedTitle,
      description: normalizedDescription,
      status: "ToDo",
      type,
      priority: "Medium",
      tags: [],
    };

    if (type === "Bug") {
      baseTask.tags.push("Bug");
      baseTask.priority = "High";
      baseTask.metadata = { colorFlag: "red" };
    } else if (type === "Epic") {
      baseTask.priority = "Low";
      baseTask.metadata = { iconFlag: "Epic" };
    }

    return baseTask;
  }

  private static generateId(): string {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    const randomPart = Math.random().toString(36).slice(2, 10);
    return `${Date.now()}-${randomPart}`;
  }
}
