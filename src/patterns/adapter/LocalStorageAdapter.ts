import { IDatabase } from "@/src/patterns/adapter/IDatabase";
import { ITask } from "@/src/patterns/types";

const DEFAULT_STORAGE_KEY = "agileflow.tasks";

export class LocalStorageAdapter implements IDatabase {
  constructor(private readonly storageKey = DEFAULT_STORAGE_KEY) {}

  async saveTask(task: ITask): Promise<ITask> {
    const tasks = await this.getTasks();
    const nextTasks = [task, ...tasks.filter((current) => current.id !== task.id)];
    this.persist(nextTasks);
    await this.simulateLatency();
    return task;
  }

  async getTasks(): Promise<ITask[]> {
    if (!this.isStorageAvailable()) {
      return [];
    }

    const serialized = window.localStorage.getItem(this.storageKey);
    if (!serialized) {
      return [];
    }

    try {
      const parsed = JSON.parse(serialized);
      if (!Array.isArray(parsed)) {
        return [];
      }

      return parsed as ITask[];
    } catch {
      return [];
    }
  }

  async updateTask(task: ITask): Promise<ITask> {
    const tasks = await this.getTasks();
    const nextTasks = tasks.map((current) => {
      if (current.id === task.id) {
        return task;
      }

      return current;
    });
    this.persist(nextTasks);
    await this.simulateLatency();
    return task;
  }

  private persist(tasks: ITask[]): void {
    if (!this.isStorageAvailable()) {
      return;
    }

    window.localStorage.setItem(this.storageKey, JSON.stringify(tasks));
  }

  private isStorageAvailable(): boolean {
    return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
  }

  private async simulateLatency(): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, 120);
    });
  }
}