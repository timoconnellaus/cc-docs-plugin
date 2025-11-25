import { Command } from "commander";
import { addTask } from "../services/task-service.js";

export const addCommand = new Command("add")
  .description("Add a new task")
  .argument("<title>", "Task title")
  .action(async (title: string) => {
    const task = await addTask(title);
    console.log(`Added task: ${task.title}`);
    console.log(`ID: ${task.id}`);
  });
