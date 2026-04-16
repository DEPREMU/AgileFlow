/**
 * Observer contract.
 *
 * Kept intentionally generic so different observers can process
 * event payloads without tight coupling to a single event schema.
 */
export interface IObserver {
  update(data: any): void;
}

/**
 * Concrete observer for activity logging.
 *
 * This dummy implementation stores messages in memory and logs to console,
 * so it can be connected later to React state or a remote audit stream.
 */
export class ActivityLoggerObserver implements IObserver {
  private readonly entries: string[] = [];

  update(data: any): void {
    const title =
      typeof data?.task?.title === "string" ? data.task.title : "Unknown task";
    const entry = `Activity: ${title} (${new Date().toISOString()})`;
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

  update(data: any): void {
    const title =
      typeof data?.task?.title === "string" ? data.task.title : "Task updated";
    const message = `Toast: ${title}`;
    this.messages.push(message);
    console.log(message);
  }

  getMessages(): string[] {
    return [...this.messages];
  }
}
