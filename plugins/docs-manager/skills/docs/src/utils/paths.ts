import { dirname, join } from "path";

/**
 * Get the plugin's base directory (plugins/docs-manager/).
 *
 * CLI source lives at: plugins/docs-manager/skills/docs/src/cli.ts
 * Need to go up 4 levels from src/ to get to plugins/docs-manager/
 */
export function getPluginDir(): string {
  // Bun.main gives us the script path: plugins/docs-manager/skills/docs/src/cli.ts
  // dirname gives: plugins/docs-manager/skills/docs/src
  // Go up 3 levels to get to plugins/docs-manager/
  return join(dirname(Bun.main), "..", "..", "..");
}

/**
 * Get the templates directory path.
 */
export function getTemplatesDir(): string {
  return join(getPluginDir(), "templates");
}

/**
 * Get the skills/docs directory path (where UPDATING_*.md files live).
 */
export function getSkillsDocsDir(): string {
  return join(getPluginDir(), "skills", "docs");
}
