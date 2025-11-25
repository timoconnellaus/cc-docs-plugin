export type TaskStatus = "pending" | "completed";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  createdAt: string;
  completedAt?: string;
}

export function createTask(title: string): Task {
  return {
    id: crypto.randomUUID(),
    title,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
}
