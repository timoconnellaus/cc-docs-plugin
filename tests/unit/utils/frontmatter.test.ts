import { describe, test, expect } from "bun:test";
import { parseFrontmatter, countLines } from "@/utils/frontmatter";

describe("parseFrontmatter", () => {
  test("extracts YAML frontmatter from content", () => {
    const content = `---
title: Test Document
author: Someone
---
# Body Content

This is the body.`;

    const result = parseFrontmatter(content);

    expect(result.frontmatter).toEqual({
      title: "Test Document",
      author: "Someone",
    });
    expect(result.body).toBe("# Body Content\n\nThis is the body.");
  });

  test("handles content without frontmatter", () => {
    const content = "# Just body\n\nNo frontmatter here.";

    const result = parseFrontmatter(content);

    expect(result.frontmatter).toBeNull();
    expect(result.body).toBe(content);
  });

  test("handles empty content", () => {
    const result = parseFrontmatter("");

    expect(result.frontmatter).toBeNull();
    expect(result.body).toBe("");
  });

  test("handles content starting with --- but no closing delimiter", () => {
    const content = "---\ntitle: Test\nNo closing delimiter";

    const result = parseFrontmatter(content);

    expect(result.frontmatter).toBeNull();
    expect(result.body).toBe(content);
  });

  test("coerces boolean values", () => {
    const content = `---
enabled: true
disabled: false
---
body`;

    const result = parseFrontmatter(content);

    expect(result.frontmatter).toEqual({
      enabled: true,
      disabled: false,
    });
  });

  test("coerces numeric values", () => {
    const content = `---
count: 42
price: 19.99
---
body`;

    const result = parseFrontmatter(content);

    expect(result.frontmatter).toEqual({
      count: 42,
      price: 19.99,
    });
  });

  test("handles frontmatter with empty values", () => {
    const content = `---
title: Test
empty:
---
body`;

    const result = parseFrontmatter(content);

    expect(result.frontmatter?.title).toBe("Test");
    expect(result.frontmatter?.empty).toBe("");
  });
});

describe("countLines", () => {
  test("counts lines in content", () => {
    expect(countLines("line1\nline2\nline3")).toBe(3);
  });

  test("counts single line", () => {
    expect(countLines("single line")).toBe(1);
  });

  test("handles empty string", () => {
    expect(countLines("")).toBe(0);
  });

  test("includes empty lines in count", () => {
    expect(countLines("line1\n\nline3")).toBe(3);
  });

  test("ignores trailing newlines", () => {
    expect(countLines("line1\nline2\n")).toBe(2);
    expect(countLines("line1\nline2\n\n\n")).toBe(2);
  });

  test("handles content with only newlines", () => {
    expect(countLines("\n\n\n")).toBe(0);
  });
});
