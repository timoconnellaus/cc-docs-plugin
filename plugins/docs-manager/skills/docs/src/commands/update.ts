import { readdir, readFile, stat } from "fs/promises";
import { join } from "path";
import { parseFrontmatter, countLines } from "../utils/frontmatter";
import { getSkillsDocsDir, getTemplatesDir } from "../utils/paths";
const DOCS_PATH = ".docs";

interface DocInfo {
  filename: string;
  relativePath: string;
  lineCount: number;
}

export interface UpdateCommandOptions {
  category: string;
}

/**
 * Run the update command - outputs a prompt for AI-assisted doc updates
 */
export async function updateCommand(
  options: UpdateCommandOptions
): Promise<void> {
  const { category } = options;
  const cwd = process.cwd();
  const skillsDocsDir = getSkillsDocsDir();
  const templatesDir = getTemplatesDir();

  // 1. Find and load the prompt file
  const promptFilename = `UPDATING_${category.toUpperCase()}.md`;
  const promptPath = join(skillsDocsDir, promptFilename);

  let promptContent: string;
  try {
    promptContent = await readFile(promptPath, "utf-8");
  } catch {
    console.error(`Error: No update prompt found for category "${category}"`);
    console.error(`Expected: ${promptPath}\n`);
    await showAvailableCategories(skillsDocsDir);
    process.exit(1);
  }

  // 2. Parse frontmatter and body
  const { body } = parseFrontmatter(promptContent);

  // 3. Gather dynamic context
  const existingDocs = await discoverExistingDocs(cwd, category);
  const templateIndex = await loadTemplateIndex(templatesDir, category);
  const templateFiles = await listTemplateFiles(templatesDir, category);

  // 4. Output combined prompt
  console.log(body.trim());
  console.log("\n---\n");
  console.log(formatCurrentState(category, existingDocs));
  console.log("\n---\n");
  console.log(formatTemplateReference(templatesDir, category, templateIndex, templateFiles));
  console.log("\n---\n");
  console.log(formatCoverageAnalysis(templateFiles, existingDocs));
}

/**
 * Show available categories by scanning for UPDATING_*.md files
 */
async function showAvailableCategories(skillsDocsDir: string): Promise<void> {
  try {
    const entries = await readdir(skillsDocsDir);
    const categories = entries
      .filter((f) => f.startsWith("UPDATING_") && f.endsWith(".md"))
      .map((f) => f.replace("UPDATING_", "").replace(".md", "").toLowerCase())
      .sort();

    if (categories.length === 0) {
      console.error("No update prompts available yet.");
      return;
    }

    console.error("Available categories:");
    for (const cat of categories) {
      console.error(`  ${cat}`);
    }
  } catch {
    console.error("Could not scan for available categories.");
  }
}

/**
 * Discover existing user docs in .docs/{category}/
 */
async function discoverExistingDocs(
  cwd: string,
  category: string
): Promise<DocInfo[]> {
  const docsDir = join(cwd, DOCS_PATH, category);

  try {
    const stats = await stat(docsDir);
    if (!stats.isDirectory()) return [];
  } catch {
    return [];
  }

  const entries = await readdir(docsDir, { withFileTypes: true });
  const docs: DocInfo[] = [];

  for (const entry of entries) {
    if (entry.isFile() && entry.name.endsWith(".md")) {
      const filePath = join(docsDir, entry.name);
      const content = await readFile(filePath, "utf-8");
      const { body } = parseFrontmatter(content);

      docs.push({
        filename: entry.name,
        relativePath: `.docs/${category}/${entry.name}`,
        lineCount: countLines(body),
      });
    }
  }

  return docs.sort((a, b) => a.filename.localeCompare(b.filename));
}

/**
 * Load the index.md template for a category
 */
async function loadTemplateIndex(
  templatesDir: string,
  category: string
): Promise<string | null> {
  const indexPath = join(templatesDir, category, "index.md");

  try {
    return await readFile(indexPath, "utf-8");
  } catch {
    return null;
  }
}

/**
 * List all template files for a category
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
 * Format the current state section
 */
function formatCurrentState(category: string, existingDocs: DocInfo[]): string {
  const lines: string[] = ["## Current State"];

  if (existingDocs.length === 0) {
    lines.push("");
    lines.push(
      `No documentation exists yet for \`${category}\`. Create the \`.docs/${category}/\` directory to get started.`
    );
  } else {
    lines.push("");
    lines.push(`Found ${existingDocs.length} existing file(s):`);
    lines.push("");
    for (const doc of existingDocs) {
      lines.push(`- \`${doc.relativePath}\` (${doc.lineCount} lines)`);
    }
  }

  return lines.join("\n");
}

/**
 * Format the template reference section
 */
function formatTemplateReference(
  templatesDir: string,
  category: string,
  indexContent: string | null,
  templateFiles: string[]
): string {
  const lines: string[] = ["## Template Reference"];

  if (!indexContent && templateFiles.length === 0) {
    lines.push("");
    lines.push(`No templates available for category \`${category}\`.`);
    return lines.join("\n");
  }

  // Show full index.md content
  if (indexContent) {
    lines.push("");
    lines.push("### Main Template: index.md");
    lines.push("");
    lines.push("```markdown");
    lines.push(indexContent.trim());
    lines.push("```");
  }

  // List other templates
  const otherTemplates = templateFiles.filter((f) => f !== "index.md");
  if (otherTemplates.length > 0) {
    lines.push("");
    lines.push("### Additional Templates");
    lines.push("");
    lines.push(
      "These templates are available for reference (read individually as needed):"
    );
    lines.push("");
    for (const template of otherTemplates) {
      const name = template.replace(".md", "").replace(/-/g, " ");
      lines.push(
        `- \`${templatesDir}/${category}/${template}\` - ${capitalize(name)}`
      );
    }
  }

  return lines.join("\n");
}

/**
 * Format the coverage analysis section
 */
function formatCoverageAnalysis(
  templateFiles: string[],
  existingDocs: DocInfo[]
): string {
  const existingFilenames = new Set(existingDocs.map((d) => d.filename));

  const lines: string[] = ["## Coverage Analysis"];
  lines.push("");
  lines.push("| Template | Exists | Action |");
  lines.push("|----------|--------|--------|");

  for (const template of templateFiles) {
    const exists = existingFilenames.has(template);
    const action = exists ? "Review for accuracy" : "Create if relevant";
    lines.push(`| ${template} | ${exists ? "Yes" : "No"} | ${action} |`);
  }

  return lines.join("\n");
}

/**
 * Capitalize the first letter of a string
 */
function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
