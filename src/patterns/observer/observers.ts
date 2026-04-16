import { ActivityEntry, IObserver, TaskEvent, ToastMessage } from "@/src/patterns/types";

type ActivityHandler = (entry: ActivityEntry) => void;
type UiHandler = (event: TaskEvent) => void;
type ToastHandler = (toast: ToastMessage) => void;

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function toHumanStatus(status: "todo" | "in_progress" | "done"): string {
  if (status === "in_progress") {
    return "In Progress";
  }

  if (status === "todo") {
    return "To Do";
  }

  return "Done";
}

export class ActivityLoggerObserver implements IObserver {
  constructor(private readonly onActivity: ActivityHandler) {}

  update(event: TaskEvent): void {
    const timestamp = event.occurredAt;

    if (event.type === "task_created") {
      this.onActivity({
        id: createId(),
        message: `Created ${event.payload.task.type.toUpperCase()} task: ${event.payload.task.title}`,
        timestamp,
      });
      return;
    }

    this.onActivity({
      id: createId(),
      message: `Moved \"${event.payload.task.title}\" from ${toHumanStatus(event.payload.fromStatus)} to ${toHumanStatus(event.payload.toStatus)}`,
      timestamp,
    });
  }
}

export class UIUpdateObserver implements IObserver {
  constructor(private readonly onUiUpdate: UiHandler) {}

  update(event: TaskEvent): void {
    this.onUiUpdate(event);
  }
}

export class ToastObserver implements IObserver {
  constructor(private readonly onToast: ToastHandler) {}

  update(event: TaskEvent): void {
    if (event.type === "task_created") {
      this.onToast({
        id: createId(),
        message: `Task created: ${event.payload.task.title}`,
        timestamp: event.occurredAt,
      });
      return;
    }

    this.onToast({
      id: createId(),
      message: `Task moved to ${toHumanStatus(event.payload.toStatus)}: ${event.payload.task.title}`,
      timestamp: event.occurredAt,
    });
  }
}