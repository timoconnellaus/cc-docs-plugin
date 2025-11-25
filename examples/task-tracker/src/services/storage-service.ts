import { homedir } from "os";
import { join } from "path";
import type { Task } from "../models/task.js";

const DATA_DIR = join(homedir(), ".task-tracker");
const DATA_FILE = join(DATA_DIR, "tasks.json");

async function ensureDataDir(): Promise<void> {
  const dir = Bun.file(DATA_DIR);
  if (!(await dir.exists())) {
    await Bun.write(DATA_FILE, "[]");
  }
}

export async function loadTasks(): Promise<Task[]> {
  await ensureDataDir();
  const file = Bun.file(DATA_FILE);
  if (!(await file.exists())) {
    return [];
  }
  const content = await file.text();
  return JSON.parse(content) as Task[];
}

export async function saveTasks(tasks: Task[]): Promise<void> {
  await ensureDataDir();
  await Bun.write(DATA_FILE, JSON.stringify(tasks, null, 2));
}

export function getDataPath(): string {
  return DATA_FILE;
}
