/**
 * Represents a relative link found in markdown content
 */
export interface RelativeLink {
  /** The link path (e.g., "./other.md") */
  path: string;
  /** Line number where link was found (1-indexed) */
  line: number;
}

/**
 * Extract relative links from markdown content.
 * Finds markdown links like [text](./path.md) or [text](../path.md).
 * Ignores absolute URLs, anchors, and mailto links.
 */
export function extractRelativeLinks(content: string): RelativeLink[] {
  const links: RelativeLink[] = [];
  const lines = content.split("\n");

  // Match markdown links: [text](path)
  const linkRegex = /\[([^\]]*)\]\(([^)]+)\)/g;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    let match;

    // Reset regex state for each line
    linkRegex.lastIndex = 0;

    while ((match = linkRegex.exec(line)) !== null) {
      const href = match[2];

      // Skip non-relative paths
      if (
        href.startsWith("http://") ||
        href.startsWith("https://") ||
        href.startsWith("mailto:") ||
        href.startsWith("#") ||
        href.startsWith("/")
      ) {
        continue;
      }

      // Only include relative paths (starting with . or without protocol)
      // Remove anchor from path (./file.md#section -> ./file.md)
      const pathWithoutAnchor = href.split("#")[0];

      // Skip empty paths (anchor-only links that were stripped)
      if (pathWithoutAnchor === "") continue;

      links.push({
        path: pathWithoutAnchor,
        line: i + 1, // 1-indexed
      });
    }
  }

  return links;
}
