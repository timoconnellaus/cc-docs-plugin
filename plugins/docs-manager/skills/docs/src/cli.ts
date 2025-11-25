#!/usr/bin/env bun

import { validateCommand, updateCommand, templateCommand, matchCommand, globMatchCommand, suggestUpdateCommand, showDocsCommand } from "./commands";

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case "get":
    // Get documentation context
    console.log("Getting documentation context...");
    break;

  case "validate":
    await validateCommand({ docsPath: args[1] });
    break;

  case "update":
    if (!args[1]) {
      console.error("Usage: docs update <category>");
      console.error("Example: docs update architecture");
      process.exit(1);
    }
    await updateCommand({ category: args[1] });
    break;

  case "template":
    if (!args[1] || !["list", "show"].includes(args[1])) {
      console.error("Usage: docs template <list|show> [options]");
      console.error("  list [category]         List categories or templates");
      console.error("  show <category> [file]  Output template content");
      process.exit(1);
    }
    await templateCommand({
      subcommand: args[1] as "list" | "show",
      category: args[2],
      file: args[3],
    });
    break;

  case "match":
    // When called from a hook, input comes via stdin
    // When called directly for testing, prompt can be passed as argument
    await matchCommand({
      promptText: args[1],
      fromStdin: !args[1]  // Read from stdin if no argument provided
    });
    break;

  case "glob-match":
    // When called from PostToolUse hook, input comes via stdin
    // When called directly for testing, file path can be passed as argument
    await globMatchCommand({
      filePath: args[1],
      fromStdin: !args[1]  // Read from stdin if no argument provided
    });
    break;

  case "suggest-update":
    // Called from Stop hook to prompt user about updating docs
    await suggestUpdateCommand({ fromStdin: true });
    break;

  case "show-docs":
    // Show current docs, templates, and coverage gaps
    await showDocsCommand();
    break;

  default:
    console.log("Usage: docs <command> [options]");
    console.log("Commands:");
    console.log("  get                    Get documentation context");
    console.log("  validate [path]        Validate docs (default: .docs/)");
    console.log("  update <category>      Get prompt for updating category docs");
    console.log("  template <list|show>   List or output templates");
    console.log("  match <prompt>         Find docs matching keywords in prompt");
    console.log("  glob-match <file>      Find docs matching file path against globs");
    console.log("  suggest-update         Prompt user to update docs (Stop hook)");
    console.log("  show-docs              Show current docs, templates, and gaps");
    process.exit(1);
}
