/**
 * Result of parsing frontmatter from content
 */
export interface FrontmatterResult {
  /** Parsed frontmatter object, or null if none found */
  frontmatter: Record<string, unknown> | null;
  /** Content without frontmatter */
  body: string;
}

/**
 * Parse YAML frontmatter from markdown content.
 * Frontmatter must start at the beginning of the file with `---`
 * and end with `---` on its own line.
 */
export function parseFrontmatter(content: string): FrontmatterResult {
  // Check if content starts with frontmatter delimiter
  if (!content.startsWith("---")) {
    return { frontmatter: null, body: content };
  }

  // Find the closing delimiter
  const endIndex = content.indexOf("\n---", 3);
  if (endIndex === -1) {
    // No closing delimiter, treat as no frontmatter
    return { frontmatter: null, body: content };
  }

  // Extract frontmatter section (between delimiters)
  const frontmatterStr = content.slice(4, endIndex).trim();

  // Parse simple YAML (key: value pairs and inline arrays)
  const frontmatter: Record<string, unknown> = {};
  for (const line of frontmatterStr.split("\n")) {
    const colonIndex = line.indexOf(":");
    if (colonIndex > 0) {
      const key = line.slice(0, colonIndex).trim();
      let value: unknown = line.slice(colonIndex + 1).trim();

      // Check for inline array syntax: [item1, item2, item3]
      if (typeof value === "string" && value.startsWith("[") && value.endsWith("]")) {
        const arrayContent = value.slice(1, -1).trim();
        if (arrayContent === "") {
          value = [];
        } else {
          value = arrayContent.split(",").map((item) => {
            const trimmed = item.trim();
            // Remove quotes if present
            if ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
                (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
              return trimmed.slice(1, -1);
            }
            return trimmed;
          });
        }
      }
      // Simple type coercion for non-array values
      else if (value === "true") value = true;
      else if (value === "false") value = false;
      else if (!isNaN(Number(value)) && value !== "") value = Number(value);

      frontmatter[key] = value;
    }
  }

  // Body starts after the closing delimiter and newline
  const bodyStart = endIndex + 4; // "\n---".length
  const body = content.slice(bodyStart).replace(/^\n/, "");

  return { frontmatter, body };
}

/**
 * Count the number of lines in content.
 * Counts all lines including empty ones.
 */
export function countLines(content: string): number {
  if (content === "") return 0;
  // Trim trailing newlines to avoid counting extra empty line at end
  const trimmed = content.replace(/\n+$/, "");
  if (trimmed === "") return 0;
  return trimmed.split("\n").length;
}
