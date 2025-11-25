import { describe, test, expect } from "bun:test";
import { injectDocsSection } from "@/generators/claude-md";

const DOCS_START = "<!-- DOCS:START -->";
const DOCS_END = "<!-- DOCS:END -->";

describe("injectDocsSection", () => {
  const sampleDocs = "# Documentation Index\n\n- [Test](./test.md)";

  describe("when CLAUDE.md does not exist", () => {
    test("creates content with markers for null input", () => {
      const result = injectDocsSection(null, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain(DOCS_START);
        expect(result.content).toContain(DOCS_END);
        expect(result.content).toContain(sampleDocs.trim());
      }
    });

    test("creates content with markers for empty string", () => {
      const result = injectDocsSection("", sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain(DOCS_START);
        expect(result.content).toContain(DOCS_END);
      }
    });
  });

  describe("when CLAUDE.md exists without markers", () => {
    test("appends docs section at end", () => {
      const existing = "# CLAUDE.md\n\nExisting content.";

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain("# CLAUDE.md");
        expect(result.content).toContain("Existing content.");
        expect(result.content).toContain(DOCS_START);
        expect(result.content).toContain(DOCS_END);
        // Ensure docs section comes after existing content
        const existingIndex = result.content.indexOf("Existing content");
        const docsIndex = result.content.indexOf(DOCS_START);
        expect(docsIndex).toBeGreaterThan(existingIndex);
      }
    });

    test("adds double newline separator before docs section", () => {
      const existing = "# CLAUDE.md\n\nContent.";

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain("Content.\n\n<!-- DOCS:START -->");
      }
    });
  });

  describe("when CLAUDE.md exists with valid markers", () => {
    test("replaces content between markers", () => {
      const existing = `# CLAUDE.md

${DOCS_START}
Old docs content
${DOCS_END}

## Other Section`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain("# CLAUDE.md");
        expect(result.content).toContain("## Other Section");
        expect(result.content).toContain(sampleDocs.trim());
        expect(result.content).not.toContain("Old docs content");
      }
    });

    test("preserves content before markers", () => {
      const existing = `# Before\n\n${DOCS_START}\nold\n${DOCS_END}`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content.startsWith("# Before")).toBe(true);
      }
    });

    test("preserves content after markers", () => {
      const existing = `${DOCS_START}\nold\n${DOCS_END}\n\n# After`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain("# After");
      }
    });
  });

  describe("when markers are malformed", () => {
    test("fails when only START marker exists", () => {
      const existing = `# CLAUDE.md\n\n${DOCS_START}\nOrphan start`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("DOCS:START without matching DOCS:END");
      }
    });

    test("fails when only END marker exists", () => {
      const existing = `# CLAUDE.md\n\nOrphan end\n${DOCS_END}`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("DOCS:END without matching DOCS:START");
      }
    });

    test("fails when multiple START markers exist", () => {
      const existing = `${DOCS_START}\n${DOCS_START}\ncontent\n${DOCS_END}`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("2 DOCS:START");
      }
    });

    test("fails when multiple END markers exist", () => {
      const existing = `${DOCS_START}\ncontent\n${DOCS_END}\n${DOCS_END}`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("2 DOCS:END");
      }
    });

    test("fails when END appears before START", () => {
      const existing = `${DOCS_END}\ncontent\n${DOCS_START}`;

      const result = injectDocsSection(existing, sampleDocs);

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.error).toContain("DOCS:END appears before DOCS:START");
      }
    });
  });

  describe("content formatting", () => {
    test("trims docs content before wrapping", () => {
      const docsWithWhitespace = "  \n# Docs\n\nContent\n  \n";

      const result = injectDocsSection(null, docsWithWhitespace);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content).toContain(`${DOCS_START}\n# Docs`);
        expect(result.content).toContain(`Content\n${DOCS_END}`);
      }
    });

    test("ends with newline", () => {
      const result = injectDocsSection(null, sampleDocs);

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.content.endsWith("\n")).toBe(true);
      }
    });
  });
});
