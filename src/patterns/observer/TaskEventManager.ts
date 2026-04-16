import { IObserver } from "@/src/patterns/observer/observers";
import { ITask, TaskStatus } from "@/src/patterns/types";

export type TaskEventName = "TASK_CREATED" | "TASK_MOVED";

export interface TaskCreatedData {
  task: ITask;
}

export interface TaskMovedData {
  task: ITask;
  fromStatus: TaskStatus;
  toStatus: TaskStatus;
}

export interface TaskEventDataMap {
  TASK_CREATED: TaskCreatedData;
  TASK_MOVED: TaskMovedData;
}

/**
 * Observer pattern Subject implementation.
 *
 * Manages subscriptions by event name so each side effect can react
 * only to the domain events it cares about.
 */
export class TaskEventManager {
  private readonly observersByEvent: Map<TaskEventName, Set<IObserver>> =
    new Map([
      ["TASK_CREATED", new Set<IObserver>()],
      ["TASK_MOVED", new Set<IObserver>()],
    ]);

  subscribe(eventName: TaskEventName, observer: IObserver): void {
    this.observersByEvent.get(eventName)?.add(observer);
  }

  unsubscribe(eventName: TaskEventName, observer: IObserver): void {
    this.observersByEvent.get(eventName)?.delete(observer);
  }

  notify<K extends TaskEventName>(
    eventName: K,
    data: TaskEventDataMap[K],
  ): void {
    const observers = this.observersByEvent.get(eventName);
    if (!observers) {
      return;
    }

    for (const observer of observers) {
      observer.update(data);
    }
  }
}
