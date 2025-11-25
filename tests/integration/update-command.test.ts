import { describe, test, expect, beforeEach, afterEach } from "bun:test";
import { mkdtemp, rm, mkdir } from "fs/promises";
import { tmpdir } from "os";
import { join } from "path";

describe("update command integration", () => {
  const projectRoot = import.meta.dir.replace("/tests/integration", "");

  test("outputs prompt for valid category", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "architecture"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stdout = await new Response(proc.stdout).text();

    expect(exitCode).toBe(0);
    expect(stdout).toContain("# Updating Architecture Documentation");
    expect(stdout).toContain("## Current State");
    expect(stdout).toContain("## Template Reference");
    expect(stdout).toContain("## Coverage Analysis");
  });

  test("includes template index.md content", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "architecture"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stdout = await new Response(proc.stdout).text();

    expect(exitCode).toBe(0);
    expect(stdout).toContain("### Main Template: index.md");
    expect(stdout).toContain("```markdown");
    expect(stdout).toContain("# Architecture");
  });

  test("lists additional templates", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "architecture"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stdout = await new Response(proc.stdout).text();

    expect(exitCode).toBe(0);
    expect(stdout).toContain("### Additional Templates");
    expect(stdout).toContain("components.md");
    expect(stdout).toContain("data-flow.md");
    expect(stdout).toContain("decisions.md");
  });

  test("shows coverage analysis table", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "architecture"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stdout = await new Response(proc.stdout).text();

    expect(exitCode).toBe(0);
    expect(stdout).toContain("| Template | Exists | Action |");
    expect(stdout).toContain("| index.md |");
  });

  test("exits with error when no category provided", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stderr = await new Response(proc.stderr).text();

    expect(exitCode).toBe(1);
    expect(stderr).toContain("Usage: docs update <category>");
  });

  test("exits with error for invalid category", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "nonexistent"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stderr = await new Response(proc.stderr).text();

    expect(exitCode).toBe(1);
    expect(stderr).toContain('No update prompt found for category "nonexistent"');
    expect(stderr).toContain("Available categories:");
    expect(stderr).toContain("architecture");
  });

  test("category is case-insensitive", async () => {
    const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "ARCHITECTURE"], {
      cwd: projectRoot,
      stdout: "pipe",
      stderr: "pipe",
    });

    const exitCode = await proc.exited;
    const stdout = await new Response(proc.stdout).text();

    expect(exitCode).toBe(0);
    expect(stdout).toContain("# Updating Architecture Documentation");
  });

  describe("with existing docs", () => {
    let docsDir: string;

    beforeEach(async () => {
      // Create docs in the actual project's .docs directory for testing
      docsDir = join(projectRoot, ".docs", "architecture");
      await mkdir(docsDir, { recursive: true });
    });

    afterEach(async () => {
      await rm(docsDir, { recursive: true, force: true });
    });

    test("shows existing docs in current state", async () => {
      await Bun.write(join(docsDir, "index.md"), "# Architecture\n\nOverview content.");
      await Bun.write(join(docsDir, "components.md"), "# Components\n\nComponent list.");

      const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "architecture"], {
        cwd: projectRoot,
        stdout: "pipe",
        stderr: "pipe",
      });

      const exitCode = await proc.exited;
      const stdout = await new Response(proc.stdout).text();

      expect(exitCode).toBe(0);
      expect(stdout).toContain("Found 2 existing file(s):");
      expect(stdout).toContain(".docs/architecture/index.md");
      expect(stdout).toContain(".docs/architecture/components.md");
    });

    test("coverage analysis shows existing files as Yes", async () => {
      await Bun.write(join(docsDir, "index.md"), "# Architecture\n\nContent.");

      const proc = Bun.spawn(["bun", "run", "plugins/docs-manager/skills/docs/src/cli.ts", "update", "architecture"], {
        cwd: projectRoot,
        stdout: "pipe",
        stderr: "pipe",
      });

      const exitCode = await proc.exited;
      const stdout = await new Response(proc.stdout).text();

      expect(exitCode).toBe(0);
      expect(stdout).toContain("| index.md | Yes |");
      expect(stdout).toContain("| components.md | No |");
    });
  });
});
