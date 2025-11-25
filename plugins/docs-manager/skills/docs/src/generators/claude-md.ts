import { join, dirname } from "path";

const DOCS_START_MARKER = "<!-- DOCS:START -->";
const DOCS_END_MARKER = "<!-- DOCS:END -->";

interface MarkerValidation {
  valid: boolean;
  startIndex: number;
  endIndex: number;
  error?: string;
}

/**
 * Validate marker integrity in existing content
 */
function validateMarkers(content: string): MarkerValidation {
  const startMatches = content.match(new RegExp(DOCS_START_MARKER, "g")) || [];
  const endMatches = content.match(new RegExp(DOCS_END_MARKER, "g")) || [];

  const startCount = startMatches.length;
  const endCount = endMatches.length;
  const startIndex = content.indexOf(DOCS_START_MARKER);
  const endIndex = content.indexOf(DOCS_END_MARKER);

  // No markers - valid (will append)
  if (startCount === 0 && endCount === 0) {
    return { valid: true, startIndex: -1, endIndex: -1 };
  }

  // Only START exists
  if (startCount > 0 && endCount === 0) {
    return {
      valid: false,
      startIndex,
      endIndex,
      error: "Found DOCS:START without matching DOCS:END",
    };
  }

  // Only END exists
  if (startCount === 0 && endCount > 0) {
    return {
      valid: false,
      startIndex,
      endIndex,
      error: "Found DOCS:END without matching DOCS:START",
    };
  }

  // Multiple markers
  if (startCount > 1 || endCount > 1) {
    return {
      valid: false,
      startIndex,
      endIndex,
      error: `Found ${startCount} DOCS:START and ${endCount} DOCS:END markers (expected 1 each)`,
    };
  }

  // Wrong order
  if (startIndex > endIndex) {
    return {
      valid: false,
      startIndex,
      endIndex,
      error: "DOCS:END appears before DOCS:START",
    };
  }

  return { valid: true, startIndex, endIndex };
}

/**
 * Wrap docs content with markers
 */
function wrapWithMarkers(docsContent: string): string {
  return `${DOCS_START_MARKER}\n${docsContent.trim()}\n${DOCS_END_MARKER}`;
}

/**
 * Inject docs content into CLAUDE.md content
 * Returns { success, content?, error? }
 */
export function injectDocsSection(
  existingContent: string | null,
  docsContent: string
): { success: true; content: string } | { success: false; error: string } {
  const wrappedDocs = wrapWithMarkers(docsContent);

  // No existing CLAUDE.md - create new
  if (existingContent === null || existingContent === "") {
    return { success: true, content: wrappedDocs + "\n" };
  }

  // Validate existing markers
  const validation = validateMarkers(existingContent);
  if (!validation.valid) {
    return { success: false, error: validation.error! };
  }

  // No markers - append at end
  if (validation.startIndex === -1) {
    const trimmed = existingContent.trimEnd();
    return { success: true, content: trimmed + "\n\n" + wrappedDocs + "\n" };
  }

  // Replace existing section
  const before = existingContent.slice(0, validation.startIndex);
  const after = existingContent.slice(
    validation.endIndex + DOCS_END_MARKER.length
  );
  return { success: true, content: before + wrappedDocs + after };
}

/**
 * Inject docs.md content into target project's CLAUDE.md
 */
export async function injectIntoClaudeMd(
  docsRoot: string,
  docsContent: string
): Promise<{
  success: boolean;
  action?: "created" | "appended" | "replaced";
  error?: string;
}> {
  // CLAUDE.md is at parent of .docs directory
  const projectRoot = dirname(docsRoot);
  const claudeMdPath = join(projectRoot, "CLAUDE.md");

  // Try to read existing CLAUDE.md
  let existingContent: string | null = null;
  let fileExists = false;
  try {
    existingContent = await Bun.file(claudeMdPath).text();
    fileExists = true;
  } catch {
    // File doesn't exist
  }

  const result = injectDocsSection(existingContent, docsContent);

  if (!result.success) {
    return { success: false, error: result.error };
  }

  await Bun.write(claudeMdPath, result.content);

  // Determine action for logging
  let action: "created" | "appended" | "replaced";
  if (!fileExists) {
    action = "created";
  } else if (existingContent && existingContent.includes(DOCS_START_MARKER)) {
    action = "replaced";
  } else {
    action = "appended";
  }

  return { success: true, action };
}
