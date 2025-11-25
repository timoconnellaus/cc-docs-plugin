import { readdir, stat } from "fs/promises";
import { join, relative } from "path";
import type { DocFile, ValidationContext, ValidateOptions } from "./types";
import { parseFrontmatter, countLines } from "../utils/frontmatter";

/**
 * Recursively find all markdown files in a directory
 */
async function findMarkdownFiles(dir: string): Promise<string[]> {
  const files: string[] = [];

  async function walk(currentDir: string): Promise<void> {
    const entries = await readdir(currentDir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = join(currentDir, entry.name);

      if (entry.isDirectory()) {
        await walk(fullPath);
      } else if (entry.name.endsWith(".md") && entry.name !== "docs.md") {
        files.push(fullPath);
      }
    }
  }

  await walk(dir);
  return files.sort();
}

/**
 * Extract keywords array from frontmatter if present and valid
 */
function extractKeywords(frontmatter: Record<string, unknown> | null): string[] | null {
  if (!frontmatter || !("keywords" in frontmatter)) {
    return null;
  }
  const keywords = frontmatter.keywords;
  if (Array.isArray(keywords)) {
    // Return as-is, validation rule will check if all items are strings
    return keywords as string[];
  }
  // Invalid format, return null (validation rule will catch this)
  return null;
}

/**
 * Extract globs array from frontmatter if present and valid
 */
function extractGlobs(frontmatter: Record<string, unknown> | null): string[] | null {
  if (!frontmatter || !("globs" in frontmatter)) {
    return null;
  }
  const globs = frontmatter.globs;
  if (Array.isArray(globs)) {
    // Return as-is, validation rule will check if all items are strings
    return globs as string[];
  }
  // Invalid format, return null (validation rule will catch this)
  return null;
}

/**
 * Load and parse a documentation file
 */
async function loadDocFile(path: string, docsRoot: string): Promise<DocFile> {
  const content = await Bun.file(path).text();
  const { frontmatter, body } = parseFrontmatter(content);

  return {
    path,
    relativePath: relative(docsRoot, path),
    content,
    frontmatter,
    body,
    bodyLineCount: countLines(body),
    keywords: extractKeywords(frontmatter),
    globs: extractGlobs(frontmatter),
  };
}

/**
 * Check if a path is a directory
 */
async function isDirectory(path: string): Promise<boolean> {
  try {
    const stats = await stat(path);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

/**
 * Build validation context by discovering and loading all doc files
 */
export async function buildValidationContext(
  docsRoot: string,
  options: ValidateOptions = {}
): Promise<ValidationContext> {
  // Check if docsRoot exists and is a directory
  if (!(await isDirectory(docsRoot))) {
    throw new Error(`Docs directory not found: ${docsRoot}`);
  }

  // Find all markdown files
  const filePaths = await findMarkdownFiles(docsRoot);

  // Load all files
  const files = await Promise.all(
    filePaths.map((path) => loadDocFile(path, docsRoot))
  );

  return {
    docsRoot,
    files,
    options,
  };
}
