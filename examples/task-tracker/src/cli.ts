#!/usr/bin/env bun
import { Command } from "commander";
import { addCommand } from "./commands/add.js";
import { listCommand } from "./commands/list.js";
import { completeCommand } from "./commands/complete.js";
import { deleteCommand } from "./commands/delete.js";

const program = new Command();

program
  .name("task")
  .description("A simple task tracker CLI")
  .version("1.0.0");

program.addCommand(addCommand);
program.addCommand(listCommand);
program.addCommand(completeCommand);
program.addCommand(deleteCommand);

program.parse();
