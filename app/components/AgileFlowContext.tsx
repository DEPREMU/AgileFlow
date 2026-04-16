"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ITask,
  IObserver,
  LocalStorageAdapter,
  TaskEventManager,
  TaskFactory,
  TaskStatus,
  TaskType,
  ActivityLoggerObserver,
  ToastObserver,
} from "@/src/patterns";

export interface CreateTaskInput {
  title: string;
  description: string;
  type: TaskType;
}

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

interface AgileFlowContextValue {
  tasks: ITask[];
  activities: ActivityEntry[];
  toasts: ToastMessage[];
  isReady: boolean;
  createTask: (input: CreateTaskInput) => Promise<void>;
  moveTask: (taskId: string, nextStatus: TaskStatus) => Promise<void>;
  dismissToast: (toastId: string) => void;
}

const AgileFlowContext = createContext<AgileFlowContextValue | null>(null);

interface ServicesBundle {
  database: LocalStorageAdapter;
  eventManager: TaskEventManager;
}

export function AgileFlowProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isReady, setIsReady] = useState(false);
  const servicesRef = useRef<ServicesBundle | null>(null);

  const dismissToast = useCallback((toastId: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId));
  }, []);

  const createUiId = useCallback(() => {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  }, []);

  useEffect(() => {
    let isMounted = true;
    const database = new LocalStorageAdapter();
    const eventManager = new TaskEventManager();
    const activityObserver = new ActivityLoggerObserver();
    const toastObserver = new ToastObserver();

    servicesRef.current = {
      database,
      eventManager,
    };

    const parseActivityEntry = (
      rawValue: string,
    ): { message: string; timestamp: string } => {
      const match = rawValue.match(/^Activity:\s*(.+)\s\(([^)]+)\)$/);
      if (!match) {
        return {
          message: rawValue,
          timestamp: new Date().toISOString(),
        };
      }

      return {
        message: match[1],
        timestamp: match[2],
      };
    };

    const activityBridge: IObserver = {
      update() {
        if (!isMounted) {
          return;
        }

        const entries = activityObserver.getEntries();
        const latestEntry = entries[entries.length - 1];
        if (!latestEntry) {
          return;
        }

        const parsed = parseActivityEntry(latestEntry);

        setActivities((current) =>
          [
            {
              id: createUiId(),
              message: parsed.message,
              timestamp: parsed.timestamp,
            },
            ...current,
          ].slice(0, 40),
        );
      },
    };

    const toastBridge: IObserver = {
      update() {
        if (!isMounted) {
          return;
        }

        const messages = toastObserver.getMessages();
        const latestMessage = messages[messages.length - 1];
        if (!latestMessage) {
          return;
        }

        setToasts((current) =>
          [
            {
              id: createUiId(),
              message: latestMessage.replace(/^Toast:\s*/i, ""),
              timestamp: new Date().toISOString(),
            },
            ...current,
          ].slice(0, 5),
        );
      },
    };

    eventManager.subscribe("TASK_CREATED", activityObserver);
    eventManager.subscribe("TASK_MOVED", activityObserver);
    eventManager.subscribe("TASK_CREATED", toastObserver);
    eventManager.subscribe("TASK_MOVED", toastObserver);
    eventManager.subscribe("TASK_CREATED", activityBridge);
    eventManager.subscribe("TASK_MOVED", activityBridge);
    eventManager.subscribe("TASK_CREATED", toastBridge);
    eventManager.subscribe("TASK_MOVED", toastBridge);

    const loadTasks = async () => {
      const loaded = await database.getTasks();
      if (!isMounted) {
        return;
      }

      setTasks(loaded);
      setIsReady(true);
    };

    void loadTasks();

    return () => {
      isMounted = false;
      servicesRef.current = null;

      eventManager.unsubscribe("TASK_CREATED", activityObserver);
      eventManager.unsubscribe("TASK_MOVED", activityObserver);
      eventManager.unsubscribe("TASK_CREATED", toastObserver);
      eventManager.unsubscribe("TASK_MOVED", toastObserver);
      eventManager.unsubscribe("TASK_CREATED", activityBridge);
      eventManager.unsubscribe("TASK_MOVED", activityBridge);
      eventManager.unsubscribe("TASK_CREATED", toastBridge);
      eventManager.unsubscribe("TASK_MOVED", toastBridge);
    };
  }, [createUiId]);

  useEffect(() => {
    if (toasts.length === 0) {
      return;
    }

    const newestToast = toasts[0];
    const timer = setTimeout(() => {
      dismissToast(newestToast.id);
    }, 2600);

    return () => {
      clearTimeout(timer);
    };
  }, [toasts, dismissToast]);

  const createTask = useCallback(async (input: CreateTaskInput) => {
    const services = servicesRef.current;
    if (!services) {
      return;
    }

    const newTask = TaskFactory.createTask(
      input.title,
      input.description,
      input.type,
    );
    setTasks((current) => [newTask, ...current]);
    await services.database.saveTask(newTask);
    services.eventManager.notify("TASK_CREATED", { task: newTask });
  }, []);

  const moveTask = useCallback(
    async (taskId: string, nextStatus: TaskStatus) => {
      const services = servicesRef.current;
      if (!services) {
        return;
      }

      const currentTask = tasks.find((task) => task.id === taskId);
      if (!currentTask || currentTask.status === nextStatus) {
        return;
      }

      const updatedTask: ITask = {
        ...currentTask,
        status: nextStatus,
      };

      setTasks((current) =>
        current.map((task) => (task.id === taskId ? updatedTask : task)),
      );

      await services.database.updateTask(updatedTask);
      services.eventManager.notify("TASK_MOVED", {
        task: updatedTask,
        fromStatus: currentTask.status,
        toStatus: nextStatus,
      });
    },
    [tasks],
  );

  const value = useMemo<AgileFlowContextValue>(
    () => ({
      tasks,
      activities,
      toasts,
      isReady,
      createTask,
      moveTask,
      dismissToast,
    }),
    [tasks, activities, toasts, isReady, createTask, moveTask, dismissToast],
  );

  return (
    <AgileFlowContext.Provider value={value}>
      {children}
    </AgileFlowContext.Provider>
  );
}

export function useAgileFlow(): AgileFlowContextValue {
  const context = useContext(AgileFlowContext);
  if (!context) {
    throw new Error("useAgileFlow must be used inside AgileFlowProvider");
  }

  return context;
}
