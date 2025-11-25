import { describe, test, expect } from "bun:test";
import { lineCountRule } from "@/validation/rules/line-count";
import type { DocFile, ValidationContext } from "@/validation/types";

function createMockFile(bodyLineCount: number): DocFile {
  return {
    path: "/docs/example.md",
    relativePath: "example.md",
    content: "",
    frontmatter: null,
    body: "line\n".repeat(bodyLineCount).trimEnd(),
    bodyLineCount,
    keywords: null,
    globs: null,
  };
}

function createMockContext(
  files: DocFile[] = [],
  maxLines?: number
): ValidationContext {
  return {
    docsRoot: "/docs",
    files,
    options: { maxLines },
  };
}

describe("line-count rule", () => {
  test("passes for files under 500 lines", () => {
    const file = createMockFile(300);
    const context = createMockContext([file]);

    const issues = lineCountRule.validate(file, context);

    expect(issues).toHaveLength(0);
  });

  test("passes for files at exactly 500 lines", () => {
    const file = createMockFile(500);
    const context = createMockContext([file]);

    const issues = lineCountRule.validate(file, context);

    expect(issues).toHaveLength(0);
  });

  test("fails for files over 500 lines", () => {
    const file = createMockFile(501);
    const context = createMockContext([file]);

    const issues = lineCountRule.validate(file, context);

    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe("line-count");
    expect(issues[0].severity).toBe("error");
    expect(issues[0].file).toBe("example.md");
  });

  test("includes line count in error message", () => {
    const file = createMockFile(550);
    const context = createMockContext([file]);

    const issues = lineCountRule.validate(file, context);

    expect(issues[0].message).toContain("550");
    expect(issues[0].message).toContain("500");
  });

  test("includes suggestion in error", () => {
    const file = createMockFile(600);
    const context = createMockContext([file]);

    const issues = lineCountRule.validate(file, context);

    expect(issues[0].suggestion).toBeDefined();
    expect(issues[0].suggestion).toContain("splitting");
  });

  test("respects custom maxLines option", () => {
    const file = createMockFile(25);
    const context = createMockContext([file], 20);

    const issues = lineCountRule.validate(file, context);

    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("25");
    expect(issues[0].message).toContain("20");
  });

  test("passes with custom maxLines when under limit", () => {
    const file = createMockFile(80);
    const context = createMockContext([file], 100);

    const issues = lineCountRule.validate(file, context);

    expect(issues).toHaveLength(0);
  });
});
