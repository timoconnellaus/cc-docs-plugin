import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { mkdtemp, rm, mkdir } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";

describe("validate command integration", () => {
  let testDir: string;

  beforeEach(async () => {
    testDir = await mkdtemp(join(tmpdir(), "docs-test-"));
  });

  afterEach(async () => {
    await rm(testDir, { recursive: true, force: true });
  });

  test("passes validation for valid docs under 500 lines", async () => {
    await Bun.write(
      join(testDir, "test.md"),
      "---\ntitle: Test\n---\n# Test\n\nContent here."
    );

    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", testDir],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(0);
  });

  test("fails validation for docs over 500 lines", async () => {
    const lines = Array(505).fill("Line of content").join("\n");
    await Bun.write(join(testDir, "toolong.md"), `# Title\n\n${lines}`);

    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", testDir],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(1);
  });

  test("fails validation for broken relative links", async () => {
    await Bun.write(
      join(testDir, "test.md"),
      "# Test\n\n[Broken](./does-not-exist.md)"
    );

    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", testDir],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(1);
  });

  test("passes validation for valid .docs/ format links", async () => {
    // Create proper project structure with .docs/ subfolder
    const docsDir = join(testDir, ".docs");
    const cliPath = join(import.meta.dir.replace("/tests/integration", ""), "plugins/docs-manager/skills/docs/src/cli.ts");
    await mkdir(docsDir, { recursive: true });
    await Bun.write(join(docsDir, "index.md"), "# Index\n\n[Other](.docs/other.md)");
    await Bun.write(join(docsDir, "other.md"), "# Other");

    const proc = Bun.spawn(
      ["bun", "run", cliPath, "validate", ".docs"],
      {
        cwd: testDir, // Run from project root so .docs/ paths resolve correctly
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(0);
  });

  test("generates docs.md index on successful validation", async () => {
    await Bun.write(join(testDir, "test.md"), "# Test\n\nContent.");

    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", testDir],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    await proc.exited;

    const indexExists = await Bun.file(join(testDir, "docs.md")).exists();
    expect(indexExists).toBe(true);

    const indexContent = await Bun.file(join(testDir, "docs.md")).text();
    expect(indexContent).toContain("# Documentation Index");
    expect(indexContent).toContain("[Test](.docs/test.md)");
  });

  test("does not generate docs.md index on failed validation", async () => {
    const lines = Array(505).fill("Line").join("\n");
    await Bun.write(join(testDir, "toolong.md"), `# Title\n${lines}`);

    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", testDir],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    await proc.exited;

    const indexExists = await Bun.file(join(testDir, "docs.md")).exists();
    expect(indexExists).toBe(false);
  });

  test("frontmatter lines are excluded from line count", async () => {
    const frontmatter = `---
title: Test
author: Someone
description: A test document
tags: [test, example]
---
`;
    // 5 lines of frontmatter + 48 lines of content = should pass
    const content = frontmatter + "# Heading\n" + Array(47).fill("Line").join("\n");

    await Bun.write(join(testDir, "test.md"), content);

    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", testDir],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(0);
  });

  test("exits with error for non-existent docs directory", async () => {
    const proc = Bun.spawn(
      ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", "/non/existent/path"],
      {
        cwd: import.meta.dir.replace("/tests/integration", ""),
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(1);
  });

  test("handles nested directory structure with .docs/ format", async () => {
    // Create proper project structure with .docs/ subfolder
    const docsDir = join(testDir, ".docs");
    const cliPath = join(import.meta.dir.replace("/tests/integration", ""), "plugins/docs-manager/skills/docs/src/cli.ts");
    await mkdir(join(docsDir, "architecture"), { recursive: true });
    await Bun.write(join(docsDir, "index.md"), "# Index\n\n[Arch](.docs/architecture/overview.md)");
    await Bun.write(join(docsDir, "architecture/overview.md"), "# Overview\n\n[Back](.docs/index.md)");

    const proc = Bun.spawn(
      ["bun", "run", cliPath, "validate", ".docs"],
      {
        cwd: testDir, // Run from project root so .docs/ paths resolve correctly
        stdout: "pipe",
        stderr: "pipe",
      }
    );

    const exitCode = await proc.exited;

    expect(exitCode).toBe(0);
  });

  describe("CLAUDE.md injection", () => {
    let projectDir: string;
    let docsDir: string;

    beforeEach(async () => {
      // Create project structure: projectDir/CLAUDE.md and projectDir/.docs/
      projectDir = await mkdtemp(join(tmpdir(), "claude-md-test-"));
      docsDir = join(projectDir, ".docs");
      await mkdir(docsDir, { recursive: true });
    });

    afterEach(async () => {
      await rm(projectDir, { recursive: true, force: true });
    });

    test("creates CLAUDE.md when it does not exist", async () => {
      await Bun.write(join(docsDir, "test.md"), "# Test\n\nContent.");

      const proc = Bun.spawn(
        ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", docsDir],
        {
          cwd: import.meta.dir.replace("/tests/integration", ""),
          stdout: "pipe",
          stderr: "pipe",
        }
      );

      const exitCode = await proc.exited;
      expect(exitCode).toBe(0);

      const claudeMdExists = await Bun.file(join(projectDir, "CLAUDE.md")).exists();
      expect(claudeMdExists).toBe(true);

      const claudeMdContent = await Bun.file(join(projectDir, "CLAUDE.md")).text();
      expect(claudeMdContent).toContain("<!-- DOCS:START -->");
      expect(claudeMdContent).toContain("<!-- DOCS:END -->");
      expect(claudeMdContent).toContain("[Test](.docs/test.md)");
    });

    test("appends docs section to existing CLAUDE.md without markers", async () => {
      await Bun.write(join(projectDir, "CLAUDE.md"), "# Project\n\nExisting content.");
      await Bun.write(join(docsDir, "test.md"), "# Test\n\nContent.");

      const proc = Bun.spawn(
        ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", docsDir],
        {
          cwd: import.meta.dir.replace("/tests/integration", ""),
          stdout: "pipe",
          stderr: "pipe",
        }
      );

      const exitCode = await proc.exited;
      expect(exitCode).toBe(0);

      const claudeMdContent = await Bun.file(join(projectDir, "CLAUDE.md")).text();
      expect(claudeMdContent).toContain("# Project");
      expect(claudeMdContent).toContain("Existing content.");
      expect(claudeMdContent).toContain("<!-- DOCS:START -->");
      expect(claudeMdContent).toContain("<!-- DOCS:END -->");
    });

    test("replaces existing docs section in CLAUDE.md", async () => {
      const existingClaudeMd = `# Project

<!-- DOCS:START -->
# Old Docs
- [Old Link](./old.md)
<!-- DOCS:END -->

## Other Section`;
      await Bun.write(join(projectDir, "CLAUDE.md"), existingClaudeMd);
      await Bun.write(join(docsDir, "new.md"), "# New Doc\n\nNew content.");

      const proc = Bun.spawn(
        ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", docsDir],
        {
          cwd: import.meta.dir.replace("/tests/integration", ""),
          stdout: "pipe",
          stderr: "pipe",
        }
      );

      const exitCode = await proc.exited;
      expect(exitCode).toBe(0);

      const claudeMdContent = await Bun.file(join(projectDir, "CLAUDE.md")).text();
      expect(claudeMdContent).toContain("# Project");
      expect(claudeMdContent).toContain("## Other Section");
      expect(claudeMdContent).toContain("[New Doc](.docs/new.md)");
      expect(claudeMdContent).not.toContain("[Old Link]");
    });

    test("fails when CLAUDE.md has orphan START marker", async () => {
      await Bun.write(join(projectDir, "CLAUDE.md"), "# Project\n\n<!-- DOCS:START -->\nOrphan");
      await Bun.write(join(docsDir, "test.md"), "# Test\n\nContent.");

      const proc = Bun.spawn(
        ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", docsDir],
        {
          cwd: import.meta.dir.replace("/tests/integration", ""),
          stdout: "pipe",
          stderr: "pipe",
        }
      );

      const exitCode = await proc.exited;
      expect(exitCode).toBe(1);

      const stderr = await new Response(proc.stderr).text();
      expect(stderr).toContain("DOCS:START without matching DOCS:END");
    });

    test("does not create CLAUDE.md on failed validation", async () => {
      const lines = Array(505).fill("Line").join("\n");
      await Bun.write(join(docsDir, "toolong.md"), `# Title\n${lines}`);

      const proc = Bun.spawn(
        ["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "validate", docsDir],
        {
          cwd: import.meta.dir.replace("/tests/integration", ""),
          stdout: "pipe",
          stderr: "pipe",
        }
      );

      await proc.exited;

      const claudeMdExists = await Bun.file(join(projectDir, "CLAUDE.md")).exists();
      expect(claudeMdExists).toBe(false);
    });
  });
});
