import { readdir, stat } from "fs/promises";
import { join, relative } from "path";
import { parseFrontmatter, countLines } from "../utils/frontmatter";
import { getTemplatesDir } from "../utils/paths";

const DEFAULT_DOCS_PATH = ".docs";

interface DocInfo {
  relativePath: string;
  lineCount: number;
}

interface CategoryInfo {
  name: string;
  description: string;
}

const CATEGORIES: CategoryInfo[] = [
  { name: "architecture", description: "System design, components, decisions" },
  { name: "packages", description: "External package documentation" },
];

/**
 * Discover all documentation files in .docs/ directory
 */
async function discoverAllDocs(docsRoot: string): Promise<DocInfo[]> {
  const docs: DocInfo[] = [];

  async function walk(dir: string): Promise<void> {
    try {
      const entries = await readdir(dir, { withFileTypes: true });

      for (const entry of entries) {
        const fullPath = join(dir, entry.name);

        if (entry.isDirectory()) {
          await walk(fullPath);
        } else if (entry.name.endsWith(".md") && entry.name !== "docs.md") {
          const content = await Bun.file(fullPath).text();
          const { body } = parseFrontmatter(content);
          docs.push({
            relativePath: relative(process.cwd(), fullPath),
            lineCount: countLines(body),
          });
        }
      }
    } catch {
      // Directory doesn't exist or isn't readable
    }
  }

  await walk(docsRoot);
  return docs.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

/**
 * List template files for a category
 */
async function listTemplateFiles(
  templatesDir: string,
  category: string
): Promise<string[]> {
  const categoryDir = join(templatesDir, category);

  try {
    const entries = await readdir(categoryDir, { withFileTypes: true });
    return entries
      .filter((e) => e.isFile() && e.name.endsWith(".md"))
      .map((e) => e.name)
      .sort();
  } catch {
    return [];
  }
}

/**
 * Check if a category has any existing docs
 */
async function categoryHasDocs(category: string): Promise<boolean> {
  const categoryDir = join(process.cwd(), DEFAULT_DOCS_PATH, category);
  try {
    const stats = await stat(categoryDir);
    if (!stats.isDirectory()) return false;
    const entries = await readdir(categoryDir);
    return entries.some((e) => e.endsWith(".md"));
  } catch {
    return false;
  }
}

/**
 * Run the show-docs command - display current docs, templates, and coverage gaps.
 * Called when user says "yes" to the update prompt.
 */
export async function showDocsCommand(): Promise<void> {
  const cwd = process.cwd();
  const docsRoot = join(cwd, DEFAULT_DOCS_PATH);
  const templatesDir = getTemplatesDir();

  // Check if .docs/ exists
  try {
    const stats = await stat(docsRoot);
    if (!stats.isDirectory()) {
      console.log("No `.docs/` directory found. Create one to get started with documentation.");
      process.exit(0);
    }
  } catch {
    console.log("No `.docs/` directory found. Create one to get started with documentation.");
    process.exit(0);
  }

  // Discover existing docs
  const existingDocs = await discoverAllDocs(docsRoot);

  console.log("## Documentation Overview\n");

  // Current docs section
  console.log("### Current Docs\n");
  if (existingDocs.length === 0) {
    console.log("No documentation files found yet.\n");
  } else {
    for (const doc of existingDocs) {
      console.log(`- \`${doc.relativePath}\` (${doc.lineCount} lines)`);
    }
    console.log();
  }

  // Available templates section
  console.log("### Available Templates\n");
  for (const cat of CATEGORIES) {
    console.log(`- **${cat.name}**: ${cat.description}`);
  }
  console.log();

  // Coverage gaps section
  console.log("### Coverage Gaps\n");
  console.log("Run `docs update <category>` to see full template and current state:\n");

  for (const cat of CATEGORIES) {
    const hasDocs = await categoryHasDocs(cat.name);
    const templates = await listTemplateFiles(templatesDir, cat.name);
    const templateCount = templates.length;

    const status = hasDocs ? "has docs" : "no docs yet";
    console.log(`- \`docs update ${cat.name}\` - ${capitalize(cat.name)} (${status}, ${templateCount} templates available)`);
  }

  process.exit(0);
}

/**
 * Capitalize the first letter of a string
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
