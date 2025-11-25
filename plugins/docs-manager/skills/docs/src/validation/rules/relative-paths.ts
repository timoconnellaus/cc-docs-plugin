import { resolve, dirname } from "path";
import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";
import { extractRelativeLinks } from "../../utils/markdown";

const DOCS_PATH_PREFIX = ".docs/";

export const relativePathsRule: ValidationRule = {
  name: "relative-paths",
  description:
    "Relative path references to other docs must point to existing files",
  defaultSeverity: "error",

  validate(file: DocFile, context: ValidationContext): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const links = extractRelativeLinks(file.body);

    // Build a set of all existing file paths for fast lookup
    const existingPaths = new Set(context.files.map((f) => f.path));

    for (const link of links) {
      let targetPath: string;

      if (link.path.startsWith(DOCS_PATH_PREFIX)) {
        // Resolve .docs/ paths from project root
        const projectRoot = context.options.projectRoot ?? process.cwd();
        targetPath = resolve(projectRoot, link.path);
      } else {
        // Resolve relative paths from current file's directory
        targetPath = resolve(dirname(file.path), link.path);
      }

      if (!existingPaths.has(targetPath)) {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          line: link.line,
          message: `Broken link: "${link.path}" does not exist`,
          suggestion: "Check if the file exists or update the path",
        });
      }
    }

    return issues;
  },
};
