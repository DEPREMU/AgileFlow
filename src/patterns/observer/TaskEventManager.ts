import { IObserver, ISubject, TaskEvent } from "@/src/patterns/types";

export class TaskEventManager implements ISubject {
  private readonly observers = new Set<IObserver>();

  registerObserver(observer: IObserver): void {
    this.observers.add(observer);
  }

  removeObserver(observer: IObserver): void {
    this.observers.delete(observer);
  }

  notify(event: TaskEvent): void {
    for (const observer of this.observers) {
      observer.update(event);
    }
  }

  publish(event: TaskEvent): void {
    this.notify(event);
  }
}