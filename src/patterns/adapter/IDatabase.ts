import { ITask } from "@/src/patterns/types";

/**
 * Adapter contract for persistence operations.
 *
 * Business logic depends on this abstraction instead of concrete storage APIs,
 * allowing future migration (for example to cloud storage) with minimal changes.
 */
export interface IDatabase {
  saveTask(task: ITask): Promise<void>;
  getTasks(): Promise<ITask[]>;
  updateTask(task: ITask): Promise<void>;
}
