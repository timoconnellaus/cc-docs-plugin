import type {
  ValidationRule,
  ValidationContext,
  ValidationResult,
  ValidationIssue,
} from "./types";
import { defaultRules } from "./rules";

/**
 * Validation pipeline that runs multiple rules against doc files
 */
export class ValidationPipeline {
  private rules: ValidationRule[];

  constructor(rules?: ValidationRule[]) {
    this.rules = rules ?? [...defaultRules];
  }

  /** Add a rule to the pipeline */
  addRule(rule: ValidationRule): this {
    this.rules.push(rule);
    return this;
  }

  /** Remove a rule by name */
  removeRule(name: string): this {
    this.rules = this.rules.filter((r) => r.name !== name);
    return this;
  }

  /** Get all registered rules */
  getRules(): ValidationRule[] {
    return [...this.rules];
  }

  /** Run all rules against the doc files in context */
  run(context: ValidationContext): ValidationResult {
    const errors: ValidationIssue[] = [];
    const warnings: ValidationIssue[] = [];

    // Run per-file validation for each rule
    for (const file of context.files) {
      for (const rule of this.rules) {
        const issues = rule.validate(file, context);
        for (const issue of issues) {
          if (issue.severity === "error") {
            errors.push(issue);
          } else {
            warnings.push(issue);
          }
        }
      }
    }

    // Run cross-file validations (for rules that support it)
    for (const rule of this.rules) {
      if (rule.validateAll) {
        const issues = rule.validateAll(context);
        for (const issue of issues) {
          if (issue.severity === "error") {
            errors.push(issue);
          } else {
            warnings.push(issue);
          }
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
      warnings,
      filesChecked: context.files.length,
      rulesRun: this.rules.map((r) => r.name),
    };
  }
}
