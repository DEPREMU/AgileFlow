/**
 * Represents the domain-level task categories.
 *
 * This core type is used by the Factory Method to assign defaults
 * without leaking conditional creation logic into the UI layer.
 */
export type TaskType = "Bug" | "Feature" | "Epic";

/**
 * Represents the Kanban workflow columns.
 */
export type TaskStatus = "ToDo" | "InProgress" | "Done";

/**
 * Represents normalized priority values managed by domain logic.
 */
export type TaskPriority = "High" | "Medium" | "Low";

/**
 * Optional metadata used by presentation layers.
 *
 * Keeping this grouped avoids coupling the domain model to specific UI components,
 * while still allowing pattern-specific flags (color/icon) required by the assignment.
 */
export interface TaskMetadata {
  colorFlag?: "red";
  iconFlag?: "Epic";
}

/**
 * Core task entity for AgileFlow domain logic.
 */
export interface ITask {
  id: string;
  title: string;
  description: string;
  status: TaskStatus;
  type: TaskType;
  priority: TaskPriority;
  tags: string[];
  metadata?: TaskMetadata;
}
