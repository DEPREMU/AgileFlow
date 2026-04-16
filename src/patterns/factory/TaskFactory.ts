import { CreateTaskInput, ITask, ITaskFactory, TaskType } from "@/src/patterns/types";

interface TaskCreator {
  create(input: CreateTaskInput, timestamp: string): ITask;
}

class BugTaskCreator implements TaskCreator {
  create(input: CreateTaskInput, timestamp: string): ITask {
    return {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description.trim(),
      type: "bug",
      status: "todo",
      priority: "high",
      colorTag: "red",
      icon: "bug",
      isHighPriority: true,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }
}

class FeatureTaskCreator implements TaskCreator {
  create(input: CreateTaskInput, timestamp: string): ITask {
    return {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description.trim(),
      type: "feature",
      status: "todo",
      priority: "medium",
      colorTag: "blue",
      icon: "spark",
      isHighPriority: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }
}

class EpicTaskCreator implements TaskCreator {
  create(input: CreateTaskInput, timestamp: string): ITask {
    return {
      id: crypto.randomUUID(),
      title: input.title.trim(),
      description: input.description.trim(),
      type: "epic",
      status: "todo",
      priority: "low",
      colorTag: "amber",
      icon: "milestone",
      isHighPriority: false,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
  }
}

export class TaskFactory implements ITaskFactory {
  private readonly creators: Record<TaskType, TaskCreator>;

  constructor() {
    this.creators = {
      bug: new BugTaskCreator(),
      feature: new FeatureTaskCreator(),
      epic: new EpicTaskCreator(),
    };
  }

  createTask(input: CreateTaskInput): ITask {
    const timestamp = new Date().toISOString();
    return this.creators[input.type].create(input, timestamp);
  }
}