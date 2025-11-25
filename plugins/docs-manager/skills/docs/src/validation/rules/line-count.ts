import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";

const DEFAULT_MAX_LINES = 500;

export const lineCountRule: ValidationRule = {
  name: "line-count",
  description: `Documentation files must be ${DEFAULT_MAX_LINES} lines or fewer (excluding frontmatter)`,
  defaultSeverity: "error",

  validate(file: DocFile, context: ValidationContext): ValidationIssue[] {
    const maxLines = context.options.maxLines ?? DEFAULT_MAX_LINES;

    if (file.bodyLineCount > maxLines) {
      return [
        {
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `File has ${file.bodyLineCount} lines (max ${maxLines})`,
          suggestion: "Consider splitting into subfolders with focused documents",
        },
      ];
    }

    return [];
  },
};
