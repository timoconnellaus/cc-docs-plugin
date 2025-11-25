import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";

export const globsRule: ValidationRule = {
  name: "globs",
  description: "Globs frontmatter field must be a non-empty array of non-empty strings",
  defaultSeverity: "error",

  validate(file: DocFile, _context: ValidationContext): ValidationIssue[] {
    // No frontmatter or no globs field - valid (globs are optional)
    if (!file.frontmatter || !("globs" in file.frontmatter)) {
      return [];
    }

    const globs = file.frontmatter.globs;

    // Must be an array
    if (!Array.isArray(globs)) {
      return [
        {
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: "globs must be an array",
          suggestion: "Use format: globs: [src/**/*.ts, lib/*.js]",
        },
      ];
    }

    // Must not be empty
    if (globs.length === 0) {
      return [
        {
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: "globs array must not be empty if present",
          suggestion: "Add at least one glob pattern or remove the globs field",
        },
      ];
    }

    // All items must be non-empty strings
    const issues: ValidationIssue[] = [];
    for (let i = 0; i < globs.length; i++) {
      const glob = globs[i];
      if (typeof glob !== "string") {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `globs[${i}] must be a string, got ${typeof glob}`,
          suggestion: "All glob patterns must be strings",
        });
      } else if (glob.trim() === "") {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `globs[${i}] must not be empty`,
          suggestion: "Remove empty patterns or provide a value",
        });
      }
    }

    return issues;
  },
};
