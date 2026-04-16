import { ITask } from "@/src/patterns/types";

interface GlobalStore {
  tasks: ITask[];
}

function getStore(): GlobalStore {
  const scopedGlobal = globalThis as typeof globalThis & {
    __agileflowStore?: GlobalStore;
  };

  if (!scopedGlobal.__agileflowStore) {
    scopedGlobal.__agileflowStore = {
      tasks: [],
    };
  }

  return scopedGlobal.__agileflowStore;
}

export function getAllTasks(): ITask[] {
  return [...getStore().tasks];
}

export function upsertTask(nextTask: ITask): ITask {
  const store = getStore();
  const existingIndex = store.tasks.findIndex(
    (task) => task.id === nextTask.id,
  );

  if (existingIndex >= 0) {
    store.tasks[existingIndex] = nextTask;
    return nextTask;
  }

  store.tasks.unshift(nextTask);
  return nextTask;
}

export function replaceTask(taskId: string, nextTask: ITask): ITask | null {
  const store = getStore();
  const existingIndex = store.tasks.findIndex((task) => task.id === taskId);
  if (existingIndex < 0) {
    return null;
  }

  store.tasks[existingIndex] = nextTask;
  return nextTask;
}
