import { describe, expect, it } from "vitest";
import { TaskFactory } from "@/src/patterns/factory/TaskFactory";

describe("TaskFactory", () => {
  it("creates Bug tasks with bug defaults", () => {
    const task = TaskFactory.createTask("Fix crash", "Null reference", "Bug");

    expect(task.type).toBe("Bug");
    expect(task.status).toBe("ToDo");
    expect(task.priority).toBe("High");
    expect(task.tags).toContain("Bug");
    expect(task.metadata?.colorFlag).toBe("red");
  });

  it("creates Epic tasks with epic defaults", () => {
    const task = TaskFactory.createTask("Roadmap", "Quarter goals", "Epic");

    expect(task.priority).toBe("Low");
    expect(task.metadata?.iconFlag).toBe("Epic");
  });

  it("creates Feature tasks with medium priority and no flags", () => {
    const task = TaskFactory.createTask(
      "Export CSV",
      "Allow exports",
      "Feature",
    );

    expect(task.priority).toBe("Medium");
    expect(task.metadata).toBeUndefined();
  });
});
