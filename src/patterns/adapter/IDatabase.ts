import { ITask } from "@/src/patterns/types";

export interface IDatabase {
  saveTask(task: ITask): Promise<ITask>;
  getTasks(): Promise<ITask[]>;
  updateTask(task: ITask): Promise<ITask>;
}