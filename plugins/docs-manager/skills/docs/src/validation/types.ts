/**
 * Represents a single documentation file being validated
 */
export interface DocFile {
  /** Absolute path to the file */
  path: string;
  /** Path relative to docs root */
  relativePath: string;
  /** Raw file content */
  content: string;
  /** Parsed YAML frontmatter (if present) */
  frontmatter: Record<string, unknown> | null;
  /** Content without frontmatter */
  body: string;
  /** Line count of body (excluding frontmatter) */
  bodyLineCount: number;
  /** Parsed keywords from frontmatter (if present and valid) */
  keywords: string[] | null;
  /** Parsed glob patterns from frontmatter (if present and valid) */
  globs: string[] | null;
}

/**
 * A validation issue found during validation
 */
export interface ValidationIssue {
  /** Rule identifier (e.g., "line-count") */
  rule: string;
  /** Severity level */
  severity: "error" | "warning";
  /** File path (relative to docs root) */
  file: string;
  /** Line number (1-indexed, optional) */
  line?: number;
  /** Human-readable error message */
  message: string;
  /** Optional suggestion for fixing the issue */
  suggestion?: string;
}

/**
 * Shared context passed to all validation rules
 */
export interface ValidationContext {
  /** Root directory being validated */
  docsRoot: string;
  /** All doc files discovered */
  files: DocFile[];
  /** Validation options */
  options: ValidateOptions;
}

/**
 * Options for the validate command
 */
export interface ValidateOptions {
  /** Maximum lines allowed per file (default: 50) */
  maxLines?: number;
  /** Project root directory for resolving .docs/ prefixed paths */
  projectRoot?: string;
}

/**
 * A validation rule interface - the core extensibility point
 */
export interface ValidationRule {
  /** Unique identifier for the rule */
  name: string;
  /** Human-readable description */
  description: string;
  /** Default severity */
  defaultSeverity: "error" | "warning";
  /**
   * Validate a single file. Return issues found.
   * Has access to full context for cross-file validation.
   */
  validate(file: DocFile, context: ValidationContext): ValidationIssue[];
  /**
   * Optional: Validate the entire doc set (for cross-file rules).
   * Called once after all individual file validations.
   */
  validateAll?(context: ValidationContext): ValidationIssue[];
}

/**
 * Result of running all validations
 */
export interface ValidationResult {
  /** Whether all validations passed (no errors) */
  valid: boolean;
  /** Validation errors */
  errors: ValidationIssue[];
  /** Validation warnings */
  warnings: ValidationIssue[];
  /** Number of files checked */
  filesChecked: number;
  /** Names of rules that were run */
  rulesRun: string[];
}
