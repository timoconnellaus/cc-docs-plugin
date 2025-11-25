import type {
  ValidationRule,
  DocFile,
  ValidationContext,
  ValidationIssue,
} from "../types";

export const keywordsRule: ValidationRule = {
  name: "keywords",
  description: "Keywords frontmatter field must be a non-empty array of non-empty strings",
  defaultSeverity: "error",

  validate(file: DocFile, _context: ValidationContext): ValidationIssue[] {
    // No frontmatter or no keywords field - valid (keywords are optional)
    if (!file.frontmatter || !("keywords" in file.frontmatter)) {
      return [];
    }

    const keywords = file.frontmatter.keywords;

    // Must be an array
    if (!Array.isArray(keywords)) {
      return [
        {
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: "keywords must be an array",
          suggestion: "Use format: keywords: [keyword1, keyword2]",
        },
      ];
    }

    // Must not be empty
    if (keywords.length === 0) {
      return [
        {
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: "keywords array must not be empty if present",
          suggestion: "Add at least one keyword or remove the keywords field",
        },
      ];
    }

    // All items must be non-empty strings
    const issues: ValidationIssue[] = [];
    for (let i = 0; i < keywords.length; i++) {
      const keyword = keywords[i];
      if (typeof keyword !== "string") {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `keywords[${i}] must be a string, got ${typeof keyword}`,
          suggestion: "All keywords must be strings",
        });
      } else if (keyword.trim() === "") {
        issues.push({
          rule: this.name,
          severity: this.defaultSeverity,
          file: file.relativePath,
          message: `keywords[${i}] must not be empty`,
          suggestion: "Remove empty keywords or provide a value",
        });
      }
    }

    return issues;
  },
};
