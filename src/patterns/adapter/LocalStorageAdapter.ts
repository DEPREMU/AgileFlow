import { IDatabase } from "@/src/patterns/adapter/IDatabase";
import { ITask } from "@/src/patterns/types";

const DEFAULT_STORAGE_KEY = "agileflow.tasks";

/**
 * Adapter pattern implementation for browser localStorage.
 *
 * This class encapsulates Web Storage details and exposes the generic IDatabase
 * contract so the domain layer remains independent of storage technology.
 */
export class LocalStorageAdapter implements IDatabase {
  constructor(private readonly storageKey = DEFAULT_STORAGE_KEY) {}

  async saveTask(task: ITask): Promise<void> {
    await this.simulateLatency();

    const tasks = this.readTasks();
    const nextTasks = [
      task,
      ...tasks.filter((current) => current.id !== task.id),
    ];
    this.persist(nextTasks);
  }

  async getTasks(): Promise<ITask[]> {
    await this.simulateLatency();
    return this.readTasks();
  }

  async updateTask(task: ITask): Promise<void> {
    await this.simulateLatency();

    const tasks = this.readTasks();
    const nextTasks = tasks.map((current) =>
      current.id === task.id ? task : current,
    );
    this.persist(nextTasks);
  }

  private readTasks(): ITask[] {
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

  private persist(tasks: ITask[]): void {
    if (!this.isStorageAvailable()) {
      return;
    }

    window.localStorage.setItem(this.storageKey, JSON.stringify(tasks));
  }

  private isStorageAvailable(): boolean {
    return (
      typeof window !== "undefined" &&
      typeof window.localStorage !== "undefined"
    );
  }

  private async simulateLatency(): Promise<void> {
    await new Promise((resolve) => {
      setTimeout(resolve, 200);
    });
  }
}
