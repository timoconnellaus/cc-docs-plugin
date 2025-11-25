import { resolve, dirname, relative, isAbsolute } from "path";
import { buildValidationContext } from "../validation";
import { hasBeenInjected, markMultipleAsInjected } from "../tracking";
import type { DocFile } from "../validation/types";

const DEFAULT_DOCS_PATH = ".docs";

/**
 * PostToolUse hook input received via stdin from Claude Code.
 */
interface PostToolUseInput {
  session_id: string;
  tool_name: string;
  tool_input: {
    file_path?: string;
    [key: string]: unknown;
  };
  cwd: string;
  transcript_path?: string;
  permission_mode?: string;
  hook_event_name?: string;
}

export interface GlobMatchCommandOptions {
  /** File path to match against (for CLI testing) */
  filePath?: string;
  /** Path to docs directory (default: .docs/) */
  docsPath?: string;
  /** Read input from stdin (for hook mode) */
  fromStdin?: boolean;
}

/**
 * Read and parse JSON input from stdin.
 */
async function readStdinJson(): Promise<PostToolUseInput | null> {
  try {
    const chunks: Buffer[] = [];
    for await (const chunk of process.stdin) {
      chunks.push(chunk);
    }
    const input = Buffer.concat(chunks).toString("utf-8").trim();
    if (!input) return null;
    return JSON.parse(input) as PostToolUseInput;
  } catch {
    return null;
  }
}

/**
 * Check if a file path matches any of the glob patterns.
 * Paths are matched relative to project root.
 */
function fileMatchesGlobs(filePath: string, globs: string[], projectRoot: string): boolean {
  // Make file path relative to project root for matching
  let relativePath = filePath;
  if (isAbsolute(filePath)) {
    relativePath = relative(projectRoot, filePath);
  }

  for (const pattern of globs) {
    const glob = new Bun.Glob(pattern);
    if (glob.match(relativePath)) {
      return true;
    }
  }
  return false;
}

/**
 * Find docs whose globs match the accessed file path.
 */
function findMatchingDocs(files: DocFile[], filePath: string, projectRoot: string): DocFile[] {
  return files.filter((file) => {
    if (!file.globs || file.globs.length === 0) {
      return false;
    }
    return fileMatchesGlobs(filePath, file.globs, projectRoot);
  });
}

/**
 * Run the glob-match command - find docs whose globs match the accessed file.
 */
export async function globMatchCommand(
  options: GlobMatchCommandOptions = {}
): Promise<void> {
  let filePath = options.filePath;
  let sessionId: string | undefined;
  let workingDir = process.cwd();

  // If fromStdin is true or no filePath provided, try to read from stdin
  if (options.fromStdin || !filePath) {
    const hookInput = await readStdinJson();
    if (hookInput) {
      // Only process Read tool events
      if (hookInput.tool_name !== "Read") {
        process.exit(0);
      }
      filePath = hookInput.tool_input.file_path;
      sessionId = hookInput.session_id;
      workingDir = hookInput.cwd || workingDir;
    }
  }

  // If still no file path, exit silently
  if (!filePath) {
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

  // Find docs with matching globs
  const matchingDocs = findMatchingDocs(context.files, filePath, projectRoot);

  if (matchingDocs.length === 0) {
    process.exit(0);
  }

  // Filter out already-injected docs (includes both keyword and glob injections)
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
