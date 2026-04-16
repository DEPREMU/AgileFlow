export type TaskType = "bug" | "feature" | "epic";

export type TaskStatus = "todo" | "in_progress" | "done";

export type TaskPriority = "high" | "medium" | "low";

export interface ITask {
  id: string;
  title: string;
  description: string;
  type: TaskType;
  status: TaskStatus;
  priority: TaskPriority;
  colorTag: string;
  icon: string;
  isHighPriority: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateTaskInput {
  title: string;
  description: string;
  type: TaskType;
}

export interface ITaskFactory {
  createTask(input: CreateTaskInput): ITask;
}

export type TaskEvent =
  | {
      type: "task_created";
      occurredAt: string;
      payload: {
        task: ITask;
      };
    }
  | {
      type: "task_moved";
      occurredAt: string;
      payload: {
        task: ITask;
        fromStatus: TaskStatus;
        toStatus: TaskStatus;
      };
    };

export interface ActivityEntry {
  id: string;
  message: string;
  timestamp: string;
}

export interface ToastMessage {
  id: string;
  message: string;
  timestamp: string;
}

export interface IObserver {
  update(event: TaskEvent): void;
}

export interface ISubject {
  registerObserver(observer: IObserver): void;
  removeObserver(observer: IObserver): void;
  notify(event: TaskEvent): void;
}