import { describe, test, expect } from "bun:test";
import { ValidationPipeline } from "@/validation/pipeline";
import type {
  ValidationRule,
  DocFile,
  ValidationContext,
} from "@/validation/types";

function createMockFile(relativePath: string, bodyLineCount = 10): DocFile {
  return {
    path: `/docs/${relativePath}`,
    relativePath,
    content: "",
    frontmatter: null,
    body: "line\n".repeat(bodyLineCount),
    bodyLineCount,
    keywords: null,
    globs: null,
  };
}

function createMockContext(files: DocFile[] = []): ValidationContext {
  return {
    docsRoot: "/docs",
    files,
    options: {},
  };
}

function createMockRule(
  name: string,
  validate: ValidationRule["validate"] = () => [],
  validateAll?: ValidationRule["validateAll"]
): ValidationRule {
  return {
    name,
    description: `Mock rule: ${name}`,
    defaultSeverity: "error",
    validate,
    validateAll,
  };
}

describe("ValidationPipeline", () => {
  test("runs all registered rules", () => {
    const rule1Called: string[] = [];
    const rule2Called: string[] = [];

    const rule1 = createMockRule("rule-1", (file) => {
      rule1Called.push(file.relativePath);
      return [];
    });

    const rule2 = createMockRule("rule-2", (file) => {
      rule2Called.push(file.relativePath);
      return [];
    });

    const pipeline = new ValidationPipeline([rule1, rule2]);
    const files = [createMockFile("a.md"), createMockFile("b.md")];
    const context = createMockContext(files);

    pipeline.run(context);

    expect(rule1Called).toEqual(["a.md", "b.md"]);
    expect(rule2Called).toEqual(["a.md", "b.md"]);
  });

  test("reports rules that were run", () => {
    const rule1 = createMockRule("rule-1");
    const rule2 = createMockRule("rule-2");

    const pipeline = new ValidationPipeline([rule1, rule2]);
    const context = createMockContext([createMockFile("test.md")]);

    const result = pipeline.run(context);

    expect(result.rulesRun).toEqual(["rule-1", "rule-2"]);
  });

  test("aggregates errors correctly", () => {
    const errorRule = createMockRule("error-rule", (file) => [
      {
        rule: "error-rule",
        severity: "error",
        file: file.relativePath,
        message: "Test error",
      },
    ]);

    const pipeline = new ValidationPipeline([errorRule]);
    const context = createMockContext([createMockFile("test.md")]);

    const result = pipeline.run(context);

    expect(result.valid).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0].message).toBe("Test error");
  });

  test("aggregates warnings correctly", () => {
    const warnRule = createMockRule("warn-rule", (file) => [
      {
        rule: "warn-rule",
        severity: "warning",
        file: file.relativePath,
        message: "Test warning",
      },
    ]);

    const pipeline = new ValidationPipeline([warnRule]);
    const context = createMockContext([createMockFile("test.md")]);

    const result = pipeline.run(context);

    expect(result.valid).toBe(true); // Warnings don't fail validation
    expect(result.warnings).toHaveLength(1);
  });

  test("calls validateAll for cross-file rules", () => {
    let validateAllCalled = false;

    const crossFileRule = createMockRule(
      "cross-file",
      () => [],
      () => {
        validateAllCalled = true;
        return [];
      }
    );

    const pipeline = new ValidationPipeline([crossFileRule]);
    const context = createMockContext([]);

    pipeline.run(context);

    expect(validateAllCalled).toBe(true);
  });

  test("reports filesChecked count", () => {
    const pipeline = new ValidationPipeline([]);
    const files = [
      createMockFile("a.md"),
      createMockFile("b.md"),
      createMockFile("c.md"),
    ];
    const context = createMockContext(files);

    const result = pipeline.run(context);

    expect(result.filesChecked).toBe(3);
  });

  test("addRule adds a rule to the pipeline", () => {
    const pipeline = new ValidationPipeline([]);
    const rule = createMockRule("added-rule");

    pipeline.addRule(rule);

    expect(pipeline.getRules().map((r) => r.name)).toContain("added-rule");
  });

  test("removeRule removes a rule by name", () => {
    const rule1 = createMockRule("rule-1");
    const rule2 = createMockRule("rule-2");

    const pipeline = new ValidationPipeline([rule1, rule2]);
    pipeline.removeRule("rule-1");

    expect(pipeline.getRules().map((r) => r.name)).toEqual(["rule-2"]);
  });

  test("uses default rules when no rules provided", () => {
    const pipeline = new ValidationPipeline();

    const ruleNames = pipeline.getRules().map((r) => r.name);

    expect(ruleNames).toContain("line-count");
    expect(ruleNames).toContain("relative-paths");
  });
});
