import { describe, expect, it, vi } from "vitest";
import { TaskEventManager } from "@/src/patterns/observer/TaskEventManager";
import { IObserver } from "@/src/patterns/observer/observers";
import { ITask } from "@/src/patterns/types";

function createTask(id: string): ITask {
  return {
    id,
    title: `Task ${id}`,
    description: "sample",
    status: "ToDo",
    type: "Feature",
    priority: "Medium",
    tags: [],
  };
}

describe("TaskEventManager", () => {
  it("notifies only observers for the selected event", () => {
    const manager = new TaskEventManager();
    const createdObserver: IObserver = { update: vi.fn() };
    const movedObserver: IObserver = { update: vi.fn() };

    manager.subscribe("TASK_CREATED", createdObserver);
    manager.subscribe("TASK_MOVED", movedObserver);

    manager.notify("TASK_CREATED", { task: createTask("1") });

    expect(createdObserver.update).toHaveBeenCalledTimes(1);
    expect(movedObserver.update).not.toHaveBeenCalled();
  });

  it("stops notifying unsubscribed observers", () => {
    const manager = new TaskEventManager();
    const observer: IObserver = { update: vi.fn() };

    manager.subscribe("TASK_MOVED", observer);
    manager.unsubscribe("TASK_MOVED", observer);

    manager.notify("TASK_MOVED", {
      task: createTask("2"),
      fromStatus: "ToDo",
      toStatus: "InProgress",
    });

    expect(observer.update).not.toHaveBeenCalled();
  });
});
