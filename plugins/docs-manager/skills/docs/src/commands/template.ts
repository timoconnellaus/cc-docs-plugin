import { readdir, readFile } from "fs/promises";
import { join } from "path";
import { getTemplatesDir } from "../utils/paths";

export interface TemplateCommandOptions {
  subcommand: "list" | "show";
  category?: string;
  file?: string;
}

export async function templateCommand(
  options: TemplateCommandOptions
): Promise<void> {
  const templatesDir = getTemplatesDir();
  const { subcommand, category, file } = options;

  switch (subcommand) {
    case "list":
      await listCommand(templatesDir, category);
      break;
    case "show":
      await showCommand(templatesDir, category, file);
      break;
  }
}

async function listCommand(templatesDir: string, category?: string): Promise<void> {
  if (!category) {
    // List all categories
    try {
      const entries = await readdir(templatesDir, { withFileTypes: true });
      const categories = entries
        .filter((e) => e.isDirectory())
        .map((e) => e.name)
        .sort();

      for (const cat of categories) {
        console.log(cat);
      }
    } catch {
      console.error("Error: Could not read templates directory.");
      process.exit(1);
    }
  } else {
    // List templates in category
    const categoryDir = join(templatesDir, category);
    try {
      const entries = await readdir(categoryDir, { withFileTypes: true });
      const templates = entries
        .filter((e) => e.isFile() && e.name.endsWith(".md"))
        .map((e) => e.name)
        .sort();

      for (const tmpl of templates) {
        console.log(tmpl);
      }
    } catch {
      console.error(`Category not found: ${category}`);
      process.exit(1);
    }
  }
}

async function showCommand(
  templatesDir: string,
  category?: string,
  file?: string
): Promise<void> {
  if (!category) {
    console.error("Usage: docs template show <category> [file]");
    process.exit(1);
  }

  const filename = file
    ? file.endsWith(".md")
      ? file
      : `${file}.md`
    : "index.md";
  const templatePath = join(templatesDir, category, filename);

  try {
    const content = await readFile(templatePath, "utf-8");
    console.log(content);
  } catch {
    console.error(`Template not found: ${category}/${filename}`);
    process.exit(1);
  }
}
