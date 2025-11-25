import { Command } from "commander";
import { completeTask } from "../services/task-service.js";

export const completeCommand = new Command("complete")
  .description("Mark a task as completed")
  .argument("<id>", "Task ID (or prefix)")
  .action(async (id: string) => {
    const task = await completeTask(id);

    if (!task) {
      console.error(`Task not found: ${id}`);
      process.exit(1);
    }

    console.log(`Completed: ${task.title}`);
  });
