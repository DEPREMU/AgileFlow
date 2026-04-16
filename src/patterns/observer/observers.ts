/**
 * Observer contract.
 *
 * Kept intentionally generic so different observers can process
 * event payloads without tight coupling to a single event schema.
 */
export interface IObserver {
  update(data: unknown): void;
}

function extractTaskTitle(data: unknown, fallback: string): string {
  if (typeof data !== "object" || data === null || !("task" in data)) {
    return fallback;
  }

  const maybeTask = (data as { task?: { title?: unknown } }).task;
  return typeof maybeTask?.title === "string" ? maybeTask.title : fallback;
}

function isMovedEvent(
  data: unknown,
): data is {
  fromStatus: string;
  toStatus: string;
  task?: { title?: unknown };
} {
  if (typeof data !== "object" || data === null) {
    return false;
  }

  return (
    "fromStatus" in data &&
    typeof (data as { fromStatus?: unknown }).fromStatus === "string" &&
    "toStatus" in data &&
    typeof (data as { toStatus?: unknown }).toStatus === "string"
  );
}

/**
 * Concrete observer for activity logging.
 *
 * This dummy implementation stores messages in memory and logs to console,
 * so it can be connected later to React state or a remote audit stream.
 */
export class ActivityLoggerObserver implements IObserver {
  private readonly entries: string[] = [];

  update(data: unknown): void {
    const title = extractTaskTitle(data, "Unknown task");
    const action = isMovedEvent(data)
      ? `Moved \"${title}\" from ${data.fromStatus} to ${data.toStatus}`
      : `Created \"${title}\"`;
    const entry = `Activity: ${action} (${new Date().toISOString()})`;
    this.entries.push(entry);
    console.log(entry);
  }

  getEntries(): string[] {
    return [...this.entries];
  }
}

/**
 * Concrete observer for toast notifications.
 *
 * This dummy implementation queues messages and logs them,
 * enabling future wiring to UI notification components.
 */
export class ToastObserver implements IObserver {
  private readonly messages: string[] = [];

  update(data: unknown): void {
    const title = extractTaskTitle(data, "Task updated");
    const message = isMovedEvent(data)
      ? `Toast: ${title} moved to ${data.toStatus}`
      : `Toast: ${title} created`;
    this.messages.push(message);
    console.log(message);
  }

  getMessages(): string[] {
    return [...this.messages];
  }
}
