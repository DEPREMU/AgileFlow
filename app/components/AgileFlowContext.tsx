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
  ActivityEntry,
  CreateTaskInput,
  ITask,
  LocalStorageAdapter,
  TaskEventManager,
  TaskFactory,
  TaskStatus,
  ToastMessage,
  ActivityLoggerObserver,
  ToastObserver,
  UIUpdateObserver,
} from "@/src/patterns";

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

export function AgileFlowProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<ITask[]>([]);
  const [activities, setActivities] = useState<ActivityEntry[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [, setUiEventCounter] = useState(0);

  const factoryRef = useRef(new TaskFactory());
  const databaseRef = useRef(new LocalStorageAdapter());
  const eventManagerRef = useRef(new TaskEventManager());

  const dismissToast = useCallback((toastId: string) => {
    setToasts((current) => current.filter((toast) => toast.id !== toastId));
  }, []);

  const handleActivity = useCallback((entry: ActivityEntry) => {
    setActivities((current) => [entry, ...current].slice(0, 40));
  }, []);

  const handleToast = useCallback((toast: ToastMessage) => {
    setToasts((current) => [toast, ...current].slice(0, 5));
  }, []);

  const handleUiUpdate = useCallback(() => {
    setUiEventCounter((current) => current + 1);
  }, []);

  useEffect(() => {
    const eventManager = eventManagerRef.current;
    const activityObserver = new ActivityLoggerObserver(handleActivity);
    const toastObserver = new ToastObserver(handleToast);
    const uiObserver = new UIUpdateObserver(handleUiUpdate);

    eventManager.registerObserver(activityObserver);
    eventManager.registerObserver(toastObserver);
    eventManager.registerObserver(uiObserver);

    return () => {
      eventManager.removeObserver(activityObserver);
      eventManager.removeObserver(toastObserver);
      eventManager.removeObserver(uiObserver);
    };
  }, [handleActivity, handleToast, handleUiUpdate]);

  useEffect(() => {
    let isMounted = true;

    const loadTasks = async () => {
      const loaded = await databaseRef.current.getTasks();
      if (!isMounted) {
        return;
      }

      setTasks(loaded);
      setIsReady(true);
    };

    void loadTasks();

    return () => {
      isMounted = false;
    };
  }, []);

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
    const newTask = factoryRef.current.createTask(input);

    setTasks((current) => [newTask, ...current]);
    await databaseRef.current.saveTask(newTask);

    eventManagerRef.current.publish({
      type: "task_created",
      occurredAt: new Date().toISOString(),
      payload: {
        task: newTask,
      },
    });
  }, []);

  const moveTask = useCallback(
    async (taskId: string, nextStatus: TaskStatus) => {
      const currentTask = tasks.find((task) => task.id === taskId);
      if (!currentTask || currentTask.status === nextStatus) {
        return;
      }

      const updatedTask: ITask = {
        ...currentTask,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };

      setTasks((current) =>
        current.map((task) => {
          if (task.id === taskId) {
            return updatedTask;
          }

          return task;
        })
      );

      await databaseRef.current.updateTask(updatedTask);

      eventManagerRef.current.publish({
        type: "task_moved",
        occurredAt: new Date().toISOString(),
        payload: {
          task: updatedTask,
          fromStatus: currentTask.status,
          toStatus: nextStatus,
        },
      });
    },
    [tasks]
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
    [tasks, activities, toasts, isReady, createTask, moveTask, dismissToast]
  );

  return <AgileFlowContext.Provider value={value}>{children}</AgileFlowContext.Provider>;
}

export function useAgileFlow(): AgileFlowContextValue {
  const context = useContext(AgileFlowContext);
  if (!context) {
    throw new Error("useAgileFlow must be used inside AgileFlowProvider");
  }

  return context;
}