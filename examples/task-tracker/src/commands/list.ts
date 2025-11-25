import { Command } from "commander";
import { listTasks } from "../services/task-service.js";
import { getRelativeTime } from "../utils/date.js";
import type { TaskStatus } from "../models/task.js";

export const listCommand = new Command("list")
  .description("List all tasks")
  .option("-s, --status <status>", "Filter by status (pending|completed)")
  .action(async (options: { status?: TaskStatus }) => {
    const tasks = await listTasks(options.status);

    if (tasks.length === 0) {
      console.log("No tasks found.");
      return;
    }

    console.log("\nTasks:");
    console.log("─".repeat(60));

    for (const task of tasks) {
      const statusIcon = task.status === "completed" ? "✓" : "○";
      const shortId = task.id.slice(0, 8);
      const time = getRelativeTime(task.createdAt);
      console.log(`${statusIcon} [${shortId}] ${task.title} (${time})`);
    }

    console.log("─".repeat(60));
    console.log(`Total: ${tasks.length} task(s)`);
  });
