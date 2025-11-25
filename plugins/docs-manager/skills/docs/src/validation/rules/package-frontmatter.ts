import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";

/**
 * Check if a file is a "package root" file that requires frontmatter.
 * Package roots are:
 * - packages/*.md (simple single-file packages)
 * - packages/[name]/index.md (complex multi-file packages)
 */
function isPackageRoot(relativePath: string): boolean {
  if (!relativePath.startsWith("packages/")) return false;

  const parts = relativePath.split("/");

  // packages/*.md - simple single-file package
  if (parts.length === 2 && parts[1].endsWith(".md")) {
    return true;
  }

  // packages/[name]/index.md - complex package index
  if (parts.length === 3 && parts[2] === "index.md") {
    return true;
  }

  return false;
}

const REQUIRED_FIELDS = ["title", "description", "usage"] as const;

export const packageFrontmatterRule: ValidationRule = {
  name: "package-frontmatter",
  description:
    "Package root files must have title, description, and usage frontmatter",
  defaultSeverity: "warning",

  validate(file: DocFile, _context: ValidationContext): ValidationIssue[] {
    // Only validate package root files
    if (!isPackageRoot(file.relativePath)) {
      return [];
    }

    const issues: ValidationIssue[] = [];

    // Check for frontmatter presence
    if (!file.frontmatter) {
      return [
        {
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: "Package file missing required frontmatter",
          suggestion:
            "Add frontmatter with title, description, and usage fields",
        },
      ];
    }

    // Check each required field
    for (const field of REQUIRED_FIELDS) {
      if (!(field in file.frontmatter)) {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `Missing required frontmatter field: ${field}`,
          suggestion: `Add ${field} field to frontmatter`,
        });
      } else if (typeof file.frontmatter[field] !== "string") {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `Frontmatter field '${field}' must be a string`,
          suggestion: `Ensure ${field} is a string value`,
        });
      } else if ((file.frontmatter[field] as string).trim() === "") {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `Frontmatter field '${field}' must not be empty`,
          suggestion: `Provide a value for ${field}`,
        });
      }
    }

    return issues;
  },
};
