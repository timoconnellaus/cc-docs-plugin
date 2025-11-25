import { mkdir, readFile, writeFile } from "fs/promises";
import { dirname, join } from "path";

/**
 * Get the tracking directory path.
 * Located in .tracking/ within the skill folder (same directory as the CLI binary).
 */
function getTrackingDir(): string {
  // process.argv[1] is the path to the CLI binary or script
  const cliPath = process.argv[1];
  const skillDir = dirname(cliPath);
  return join(skillDir, ".tracking");
}

/**
 * Get the path to the session tracking file.
 */
function getSessionFilePath(sessionId: string): string {
  return join(getTrackingDir(), `${sessionId}.json`);
}

/**
 * Session tracking data structure.
 */
interface SessionData {
  injectedDocs: string[];
}

/**
 * Load session data from disk.
 */
async function loadSessionData(sessionId: string): Promise<SessionData> {
  const filePath = getSessionFilePath(sessionId);
  try {
    const content = await readFile(filePath, "utf-8");
    return JSON.parse(content) as SessionData;
  } catch {
    // File doesn't exist or is invalid, return empty session
    return { injectedDocs: [] };
  }
}

/**
 * Save session data to disk.
 */
async function saveSessionData(sessionId: string, data: SessionData): Promise<void> {
  const trackingDir = getTrackingDir();
  const filePath = getSessionFilePath(sessionId);

  // Ensure tracking directory exists
  await mkdir(trackingDir, { recursive: true });

  await writeFile(filePath, JSON.stringify(data, null, 2));
}

/**
 * Check if a document has already been injected in this session.
 */
export async function hasBeenInjected(sessionId: string, docPath: string): Promise<boolean> {
  const data = await loadSessionData(sessionId);
  return data.injectedDocs.includes(docPath);
}

/**
 * Mark a document as injected in this session.
 */
export async function markAsInjected(sessionId: string, docPath: string): Promise<void> {
  const data = await loadSessionData(sessionId);
  if (!data.injectedDocs.includes(docPath)) {
    data.injectedDocs.push(docPath);
    await saveSessionData(sessionId, data);
  }
}

/**
 * Mark multiple documents as injected in this session.
 */
export async function markMultipleAsInjected(sessionId: string, docPaths: string[]): Promise<void> {
  const data = await loadSessionData(sessionId);
  for (const docPath of docPaths) {
    if (!data.injectedDocs.includes(docPath)) {
      data.injectedDocs.push(docPath);
    }
  }
  await saveSessionData(sessionId, data);
}

/**
 * Get all injected docs for a session.
 */
export async function getInjectedDocs(sessionId: string): Promise<string[]> {
  const data = await loadSessionData(sessionId);
  return data.injectedDocs;
}
