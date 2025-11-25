import { Command } from "commander";
import { deleteTask } from "../services/task-service.js";

export const deleteCommand = new Command("delete")
  .description("Delete a task")
  .argument("<id>", "Task ID (or prefix)")
  .action(async (id: string) => {
    const task = await deleteTask(id);

    if (!task) {
      console.error(`Task not found: ${id}`);
      process.exit(1);
    }

    console.log(`Deleted: ${task.title}`);
  });
