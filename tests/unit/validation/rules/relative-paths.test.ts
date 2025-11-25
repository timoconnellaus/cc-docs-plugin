import { describe, test, expect } from "bun:test";
import { relativePathsRule } from "@/validation/rules/relative-paths";
import type { DocFile, ValidationContext } from "@/validation/types";

function createMockFile(
  relativePath: string,
  body: string,
  basePath = "/docs"
): DocFile {
  return {
    path: `${basePath}/${relativePath}`,
    relativePath,
    content: body,
    frontmatter: null,
    body,
    bodyLineCount: body.split("\n").length,
    keywords: null,
    globs: null,
  };
}

function createMockContext(files: DocFile[]): ValidationContext {
  return {
    docsRoot: "/docs",
    files,
    options: {},
  };
}

describe("relative-paths rule", () => {
  test("passes for valid relative links", () => {
    const index = createMockFile("index.md", "See [other](./other.md)");
    const other = createMockFile("other.md", "# Other");
    const context = createMockContext([index, other]);

    const issues = relativePathsRule.validate(index, context);

    expect(issues).toHaveLength(0);
  });

  test("fails for broken relative links", () => {
    const index = createMockFile("index.md", "See [missing](./missing.md)");
    const context = createMockContext([index]);

    const issues = relativePathsRule.validate(index, context);

    expect(issues).toHaveLength(1);
    expect(issues[0].rule).toBe("relative-paths");
    expect(issues[0].severity).toBe("error");
    expect(issues[0].message).toContain("missing.md");
  });

  test("reports correct line number for broken links", () => {
    const content = `# Title

Some text here.

See [broken](./nope.md) for more.`;
    const file = createMockFile("index.md", content);
    const context = createMockContext([file]);

    const issues = relativePathsRule.validate(file, context);

    expect(issues[0].line).toBe(5);
  });

  test("handles parent directory references", () => {
    const nested = createMockFile(
      "sub/nested.md",
      "See [parent](../index.md)",
      "/docs"
    );
    // Parent file path would be /docs/index.md
    const parent = createMockFile("index.md", "# Parent");
    const context = createMockContext([nested, parent]);

    const issues = relativePathsRule.validate(nested, context);

    expect(issues).toHaveLength(0);
  });

  test("fails for broken parent directory references", () => {
    const nested = createMockFile(
      "sub/nested.md",
      "See [parent](../missing.md)",
      "/docs"
    );
    const context = createMockContext([nested]);

    const issues = relativePathsRule.validate(nested, context);

    expect(issues).toHaveLength(1);
    expect(issues[0].message).toContain("../missing.md");
  });

  test("ignores absolute URLs", () => {
    const file = createMockFile(
      "index.md",
      "[Google](https://google.com) and [example](http://example.com)"
    );
    const context = createMockContext([file]);

    const issues = relativePathsRule.validate(file, context);

    expect(issues).toHaveLength(0);
  });

  test("ignores anchor-only links", () => {
    const file = createMockFile("index.md", "See [section](#section) below");
    const context = createMockContext([file]);

    const issues = relativePathsRule.validate(file, context);

    expect(issues).toHaveLength(0);
  });

  test("validates link path without anchor", () => {
    const index = createMockFile("index.md", "See [section](./other.md#intro)");
    const other = createMockFile("other.md", "# Other");
    const context = createMockContext([index, other]);

    const issues = relativePathsRule.validate(index, context);

    expect(issues).toHaveLength(0);
  });

  test("reports multiple broken links", () => {
    const content = `# Index

- [First](./first.md)
- [Second](./second.md)
- [Third](./third.md)`;
    const file = createMockFile("index.md", content);
    const context = createMockContext([file]);

    const issues = relativePathsRule.validate(file, context);

    expect(issues).toHaveLength(3);
  });

  test("includes suggestion in error", () => {
    const file = createMockFile("index.md", "[broken](./nope.md)");
    const context = createMockContext([file]);

    const issues = relativePathsRule.validate(file, context);

    expect(issues[0].suggestion).toBeDefined();
  });
});
