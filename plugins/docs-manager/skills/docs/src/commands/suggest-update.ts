import { resolve } from "path";
import { stat } from "fs/promises";

const DEFAULT_DOCS_PATH = ".docs";

/**
 * Hook input data received via stdin from Claude Code Stop hook.
 */
interface StopHookInput {
  session_id: string;
  cwd: string;
  stop_hook_active?: boolean;
  transcript_path?: string;
  permission_mode?: string;
  hook_event_name?: string;
}

export interface SuggestUpdateCommandOptions {
  /** Read input from stdin (for hook mode) */
  fromStdin?: boolean;
}

/**
 * Read and parse JSON input from stdin.
 */
async function readStdinJson(): Promise<StopHookInput | null> {
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const input = Buffer.concat(chunks).toString("utf-8").trim();
    if (!input) return null;
    return JSON.parse(input) as StopHookInput;
  } catch {
    return null;
  }
}

/**
 * Check if the docs directory exists
 */
async function docsDirectoryExists(cwd: string): Promise<boolean> {
  try {
    const docsPath = resolve(cwd, DEFAULT_DOCS_PATH);
    const stats = await stat(docsPath);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Run the suggest-update command - output a prompt asking if user wants to update docs.
 * Called from the Stop hook after AI finishes responding.
 */
export async function suggestUpdateCommand(
  options: SuggestUpdateCommandOptions = {}
): Promise<void> {
  // Read hook input from stdin
  const hookInput = await readStdinJson();

  // No input - exit silently
  if (!hookInput) {
    process.exit(0);
  }

  // CRITICAL: Prevent infinite loops
  // If stop_hook_active is true, we're already in a continuation triggered by a hook
  if (hookInput.stop_hook_active) {
    process.exit(0);
  }

  const workingDir = hookInput.cwd || process.cwd();

  // Check if .docs/ directory exists - if not, nothing to update
  if (!(await docsDirectoryExists(workingDir))) {
    process.exit(0);
  }

  // Output the reflection prompt
  console.log(`
---

**Would you like to reflect on your recent changes and update documentation?**

If yes, I'll run \`show-docs\` to display:
- Current documentation files
- Available templates
- Coverage gaps

Categories available: architecture, packages

Just say "yes" or "update docs" to continue, or ignore to skip.
`.trim());

  process.exit(0);
}
