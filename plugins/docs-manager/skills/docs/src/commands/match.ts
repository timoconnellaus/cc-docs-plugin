import { resolve, dirname } from "path";
import { buildValidationContext } from "../validation";
import { hasBeenInjected, markMultipleAsInjected } from "../tracking";
import type { DocFile } from "../validation/types";

const DEFAULT_DOCS_PATH = ".docs";

/**
 * Hook input data received via stdin from Claude Code.
 */
interface HookInput {
  session_id: string;
  prompt: string;
  cwd: string;
  transcript_path?: string;
  permission_mode?: string;
  hook_event_name?: string;
}

export interface MatchCommandOptions {
  /** The user's prompt text to match against (for CLI testing) */
  promptText?: string;
  /** Path to docs directory (default: .docs/) */
  docsPath?: string;
  /** Read input from stdin (for hook mode) */
  fromStdin?: boolean;
}

/**
 * Read and parse JSON input from stdin.
 */
async function readStdinJson(): Promise<HookInput | null> {
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const input = Buffer.concat(chunks).toString("utf-8").trim();
    if (!input) return null;
    return JSON.parse(input) as HookInput;
  } catch {
    return null;
  }
}

/**
 * Check if a keyword matches a word in the text (case-insensitive, word boundary).
 */
function keywordMatches(keyword: string, text: string): boolean {
  // Create a regex that matches the keyword as a whole word (case-insensitive)
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const regex = new RegExp(`\\b${escaped}\\b`, "i");
  return regex.test(text);
}

/**
 * Find docs whose keywords match terms in the prompt text.
 */
function findMatchingDocs(files: DocFile[], promptText: string): DocFile[] {
  return files.filter((file) => {
    if (!file.keywords || file.keywords.length === 0) {
      return false;
    }
    return file.keywords.some((keyword) => keywordMatches(keyword, promptText));
  });
}

/**
 * Run the match command - find docs matching keywords in the prompt.
 */
export async function matchCommand(
  options: MatchCommandOptions = {}
): Promise<void> {
  let promptText = options.promptText;
  let sessionId: string | undefined;
  let workingDir = process.cwd();

  // If fromStdin is true or no promptText provided, try to read from stdin
  if (options.fromStdin || !promptText) {
    const hookInput = await readStdinJson();
    if (hookInput) {
      promptText = hookInput.prompt;
      sessionId = hookInput.session_id;
      workingDir = hookInput.cwd || workingDir;
    }
  }

  // If still no prompt text, exit silently
  if (!promptText) {
    process.exit(0);
  }

  // If no session ID, we can't track - exit silently
  if (!sessionId) {
    process.exit(0);
  }

  const docsPath = options.docsPath ?? DEFAULT_DOCS_PATH;
  const docsRoot = resolve(workingDir, docsPath);
  const projectRoot = dirname(docsRoot);

  // Build context (discovers and loads all doc files)
  let context;
  try {
    context = await buildValidationContext(docsRoot, { projectRoot });
  } catch {
    // Docs directory doesn't exist or isn't readable - exit silently
    process.exit(0);
  }

  if (context.files.length === 0) {
    process.exit(0);
  }

  // Find docs with matching keywords
  const matchingDocs = findMatchingDocs(context.files, promptText);

  if (matchingDocs.length === 0) {
    process.exit(0);
  }

  // Filter out already-injected docs
  const newDocs: DocFile[] = [];
  for (const doc of matchingDocs) {
    const alreadyInjected = await hasBeenInjected(sessionId, doc.relativePath);
    if (!alreadyInjected) {
      newDocs.push(doc);
    }
  }

  if (newDocs.length === 0) {
    process.exit(0);
  }

  // Output matched doc content
  for (let i = 0; i < newDocs.length; i++) {
    const doc = newDocs[i];
    if (i > 0) {
      console.log("\n---\n");
    }
    console.log(`<!-- doc: ${doc.relativePath} -->`);
    console.log(doc.body);
  }

  // Mark docs as injected
  await markMultipleAsInjected(
    sessionId,
    newDocs.map((d) => d.relativePath)
  );

  process.exit(0);
}
