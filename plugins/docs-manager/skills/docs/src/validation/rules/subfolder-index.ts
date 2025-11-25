import { dirname, basename } from "path";
import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";

/**
 * Get all unique subfolder paths that have files (excluding root-level files)
 */
function getSubfoldersWithFiles(files: DocFile[]): Map<string, DocFile[]> {
  const subfolders = new Map<string, DocFile[]>();

  for (const file of files) {
    const dir = dirname(file.relativePath);
    // Skip root-level files
    if (dir === ".") continue;

    // Only track subfolders (paths with at least 2 levels like "packages/tanstack-db")
    if (!dir.includes("/")) continue;

    if (!subfolders.has(dir)) {
      subfolders.set(dir, []);
    }
    subfolders.get(dir)!.push(file);
  }

  return subfolders;
}

/**
 * Extract all markdown link paths from content
 */
function extractLinkPaths(content: string): string[] {
  const linkRegex = /\[([^\]]*)\]\(([^)]+)\)/g;
  const paths: string[] = [];
  let match;

  while ((match = linkRegex.exec(content)) !== null) {
    paths.push(match[2]);
  }

  return paths;
}

export const subfolderIndexRule: ValidationRule = {
  name: "subfolder-index",
  description: "Subfolders must have index.md that references all sibling files",
  defaultSeverity: "error",

  validate(_file: DocFile, _context: ValidationContext): ValidationIssue[] {
    // Per-file validation not needed, we use validateAll
    return [];
  },

  validateAll(context: ValidationContext): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const subfolders = getSubfoldersWithFiles(context.files);

    for (const [subfolderPath, filesInFolder] of subfolders) {
      const indexFile = filesInFolder.find(
        (f) => basename(f.relativePath) === "index.md"
      );

      // Check if index.md exists
      if (!indexFile) {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: `${subfolderPath}/index.md`,
          message: `Missing index.md in subfolder "${subfolderPath}"`,
          suggestion: `Create an index.md file that links to all files in this folder`,
        });
        continue;
      }

      // Get non-index files in this folder
      const siblingFiles = filesInFolder.filter(
        (f) => basename(f.relativePath) !== "index.md"
      );

      if (siblingFiles.length === 0) continue;

      // Extract links from index.md
      const linkPaths = extractLinkPaths(indexFile.body);

      // Check each sibling file is referenced
      for (const sibling of siblingFiles) {
        const siblingFilename = basename(sibling.relativePath);
        const fullDocsPath = `.docs/${sibling.relativePath}`;

        // Check if any link references this file (by filename or full path)
        const isReferenced = linkPaths.some(
          (linkPath) =>
            linkPath === fullDocsPath ||
            linkPath.endsWith(`/${siblingFilename}`) ||
            linkPath === `./${siblingFilename}` ||
            linkPath === siblingFilename
        );

        if (!isReferenced) {
          issues.push({
            rule: this.name,
            severity: this.defaultSeverity,
            file: indexFile.relativePath,
            message: `index.md does not reference sibling file "${siblingFilename}"`,
            suggestion: `Add a link to .docs/${sibling.relativePath}`,
          });
        }
      }
    }

    return issues;
  },
};
