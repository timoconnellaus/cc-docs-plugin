import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";
import { extractRelativeLinks } from "../../utils/markdown";

const DOCS_PATH_PREFIX = ".docs/";

export const linkFormatRule: ValidationRule = {
  name: "link-format",
  description: "Markdown links must use .docs/{full path} format",
  defaultSeverity: "error",

  validate(file: DocFile, context: ValidationContext): ValidationIssue[] {
    const issues: ValidationIssue[] = [];
    const links = extractRelativeLinks(file.body);

    for (const link of links) {
      if (!link.path.startsWith(DOCS_PATH_PREFIX)) {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          line: link.line,
          message: `Invalid link format: "${link.path}" must use .docs/{full path} format`,
          suggestion: `Change to .docs/... format (e.g., .docs/architecture/index.md)`,
        });
      }
    }

    return issues;
  },
};
