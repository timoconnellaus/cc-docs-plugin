import { createTask, type Task, type TaskStatus } from "../models/task.js";
import { loadTasks, saveTasks } from "./storage-service.js";

export async function addTask(title: string): Promise<Task> {
  const tasks = await loadTasks();
  const task = createTask(title);
  tasks.push(task);
  await saveTasks(tasks);
  return task;
}

export async function listTasks(filter?: TaskStatus): Promise<Task[]> {
  const tasks = await loadTasks();
  if (filter) {
    return tasks.filter((t) => t.status === filter);
  }
  return tasks;
}

export async function completeTask(id: string): Promise<Task | null> {
  const tasks = await loadTasks();
  const task = tasks.find((t) => t.id === id || t.id.startsWith(id));
  if (!task) return null;

  task.status = "completed";
  task.completedAt = new Date().toISOString();
  await saveTasks(tasks);
  return task;
}

export async function deleteTask(id: string): Promise<Task | null> {
  const tasks = await loadTasks();
  const index = tasks.findIndex((t) => t.id === id || t.id.startsWith(id));
  if (index === -1) return null;

  const [deleted] = tasks.splice(index, 1);
  await saveTasks(tasks);
  return deleted;
}

export async function getTask(id: string): Promise<Task | null> {
  const tasks = await loadTasks();
  return tasks.find((t) => t.id === id || t.id.startsWith(id)) ?? null;
}
