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
  CloudApiAdapter,
  IDatabase,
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

export type CollaborationMode = "Local" | "Cloud";

interface AgileFlowContextValue {
  tasks: ITask[];
  activities: ActivityEntry[];
  toasts: ToastMessage[];
  isReady: boolean;
  isAuthenticating: boolean;
  currentUser: string | null;
  collaborationMode: CollaborationMode;
  createTask: (input: CreateTaskInput) => Promise<void>;
  moveTask: (taskId: string, nextStatus: TaskStatus) => Promise<void>;
  signIn: (userId: string) => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  dismissToast: (toastId: string) => void;
}

const AgileFlowContext = createContext<AgileFlowContextValue | null>(null);

interface ServicesBundle {
  database: IDatabase;
  eventManager: TaskEventManager;
}

interface SessionResponse {
  authenticated?: boolean;
  userId?: string | null;
  error?: string;
}

function getTaskTitle(data: unknown, fallback = "Unknown task"): string {
  if (typeof data !== "object" || data === null || !("task" in data)) {
    return fallback;
  }

  const task = (data as { task?: { title?: unknown } }).task;
  return typeof task?.title === "string" ? task.title : fallback;
}

function isMoveData(data: unknown): data is {
  fromStatus: TaskStatus;
  toStatus: TaskStatus;
  task?: { title?: string };
} {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  const raw = data as {
    fromStatus?: unknown;
    toStatus?: unknown;
  };

  return (
    typeof raw.fromStatus === "string" &&
    typeof raw.toStatus === "string" &&
    ["ToDo", "InProgress", "Done"].includes(raw.fromStatus) &&
    ["ToDo", "InProgress", "Done"].includes(raw.toStatus)
  );
}

export function AgileFlowProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [collaborationMode, setCollaborationMode] =
    useState<CollaborationMode>("Local");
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

  const loadTasksFromDatabase = useCallback(async (database: IDatabase) => {
    const loaded = await database.getTasks();
    setTasks(loaded);
  }, []);

  const switchToLocalMode = useCallback(async () => {
    const services = servicesRef.current;
    if (!services) {
      return;
    }

    const localDatabase = new LocalStorageAdapter();
    services.database = localDatabase;
    setCollaborationMode("Local");
    setCurrentUser(null);
    await loadTasksFromDatabase(localDatabase);
  }, [loadTasksFromDatabase]);

  useEffect(() => {
    let isMounted = true;
    const eventManager = new TaskEventManager();
    const activityObserver = new ActivityLoggerObserver();
    const toastObserver = new ToastObserver();

    servicesRef.current = {
      database: new LocalStorageAdapter(),
      eventManager,
    };

    const setTasksIfMounted = (nextTasks: ITask[]) => {
      if (!isMounted) {
        return;
      }

      setTasks(nextTasks);
    };

    const activityBridge: IObserver = {
      update(data) {
        if (!isMounted) {
          return;
        }

        const title = getTaskTitle(data);
        const message = isMoveData(data)
          ? `Moved \"${title}\" from ${data.fromStatus} to ${data.toStatus}`
          : `Created \"${title}\"`;

        setActivities((current) =>
          [
            {
              id: createUiId(),
              message,
              timestamp: new Date().toISOString(),
            },
            ...current,
          ].slice(0, 40),
        );
      },
    };

    const toastBridge: IObserver = {
      update(data) {
        if (!isMounted) {
          return;
        }

        const title = getTaskTitle(data, "Task updated");
        const message = isMoveData(data)
          ? `${title} moved to ${data.toStatus}`
          : `${title} created`;

        setToasts((current) =>
          [
            {
              id: createUiId(),
              message,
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

    const bootstrap = async () => {
      try {
        const response = await fetch("/api/auth/session", {
          method: "GET",
          credentials: "include",
        });

        if (!response.ok) {
          throw new Error("Failed to read collaboration session");
        }

        const payload = (await response.json()) as SessionResponse;
        if (payload.authenticated && typeof payload.userId === "string") {
          const cloudDatabase = new CloudApiAdapter();
          const loaded = await cloudDatabase.getTasks();
          if (!isMounted) {
            return;
          }

          if (servicesRef.current) {
            servicesRef.current.database = cloudDatabase;
          }
          setCurrentUser(payload.userId);
          setCollaborationMode("Cloud");
          setTasksIfMounted(loaded);
          return;
        }
      } catch {}

      const localDatabase = new LocalStorageAdapter();
      const loaded = await localDatabase.getTasks();
      if (!isMounted) {
        return;
      }

      if (servicesRef.current) {
        servicesRef.current.database = localDatabase;
      }
      setCurrentUser(null);
      setCollaborationMode("Local");
      setTasksIfMounted(loaded);
    };

    void bootstrap().finally(() => {
      if (isMounted) {
        setIsReady(true);
      }
    });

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

  const signIn = useCallback(
    async (userId: string): Promise<{ ok: boolean; error?: string }> => {
      const trimmedUser = userId.trim();
      if (!trimmedUser) {
        return { ok: false, error: "User id is required" };
      }

      setIsAuthenticating(true);
      setIsReady(false);

      try {
        const response = await fetch("/api/auth/session", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify({ userId: trimmedUser }),
        });

        const payload = (await response.json()) as SessionResponse;
        if (!response.ok || !payload.authenticated) {
          return {
            ok: false,
            error: payload.error ?? "Unable to authenticate user",
          };
        }

        const services = servicesRef.current;
        if (!services) {
          return { ok: false, error: "Service unavailable" };
        }

        const cloudDatabase = new CloudApiAdapter();
        services.database = cloudDatabase;
        setCurrentUser(payload.userId ?? trimmedUser);
        setCollaborationMode("Cloud");
        await loadTasksFromDatabase(cloudDatabase);
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Unable to connect to collaboration API",
        };
      } finally {
        setIsReady(true);
        setIsAuthenticating(false);
      }
    },
    [loadTasksFromDatabase],
  );

  const signOut = useCallback(async () => {
    setIsAuthenticating(true);
    setIsReady(false);

    try {
      await fetch("/api/auth/session", {
        method: "DELETE",
        credentials: "include",
      });
      await switchToLocalMode();
    } finally {
      setIsAuthenticating(false);
      setIsReady(true);
    }
  }, [switchToLocalMode]);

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

  const createTask = useCallback(
    async (input: CreateTaskInput) => {
      const services = servicesRef.current;
      if (!services) {
        return;
      }

      const newTask = TaskFactory.createTask(
        input.title,
        input.description,
        input.type,
      );

      try {
        setTasks((current) => [newTask, ...current]);
        await services.database.saveTask(newTask);
      } catch {
        await loadTasksFromDatabase(services.database);
        return;
      }

      services.eventManager.notify("TASK_CREATED", { task: newTask });
    },
    [loadTasksFromDatabase],
  );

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

      try {
        await services.database.updateTask(updatedTask);
      } catch {
        await loadTasksFromDatabase(services.database);
        return;
      }

      services.eventManager.notify("TASK_MOVED", {
        task: updatedTask,
        fromStatus: currentTask.status,
        toStatus: nextStatus,
      });
    },
    [tasks, loadTasksFromDatabase],
  );

  const value = useMemo<AgileFlowContextValue>(
    () => ({
      tasks,
      activities,
      toasts,
      isReady,
      isAuthenticating,
      currentUser,
      collaborationMode,
      createTask,
      moveTask,
      signIn,
      signOut,
      dismissToast,
    }),
    [
      tasks,
      activities,
      toasts,
      isReady,
      isAuthenticating,
      currentUser,
      collaborationMode,
      createTask,
      moveTask,
      signIn,
      signOut,
      dismissToast,
    ],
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
