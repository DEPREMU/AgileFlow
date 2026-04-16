import { beforeEach, describe, expect, it } from "vitest";
import { LocalStorageAdapter } from "@/src/patterns/adapter/LocalStorageAdapter";
import { ITask } from "@/src/patterns/types";

function makeTask(id: string, overrides: Partial<ITask> = {}): ITask {
  return {
    id,
    title: `Task ${id}`,
    description: "sample",
    status: "ToDo",
    type: "Feature",
    priority: "Medium",
    tags: [],
    ...overrides,
  };
}

describe("LocalStorageAdapter", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("saves and retrieves tasks", async () => {
    const adapter = new LocalStorageAdapter("tests.tasks");
    const task = makeTask("1");

    await adapter.saveTask(task);
    const tasks = await adapter.getTasks();

    expect(tasks).toHaveLength(1);
    expect(tasks[0]).toMatchObject({ id: "1", title: "Task 1" });
  });

  it("updates an existing task", async () => {
    const adapter = new LocalStorageAdapter("tests.tasks");
    const original = makeTask("2", { status: "ToDo" });

    await adapter.saveTask(original);
    await adapter.updateTask({ ...original, status: "Done" });

    const tasks = await adapter.getTasks();
    expect(tasks[0].status).toBe("Done");
  });
});
