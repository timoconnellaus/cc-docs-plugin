import { resolve, dirname } from "path";
import { ValidationPipeline, buildValidationContext } from "../validation";
import { generateDocsIndex, writeDocsIndex } from "../generators/docs-index";
import { injectIntoClaudeMd } from "../generators/claude-md";

const DEFAULT_DOCS_PATH = ".docs";

export interface ValidateCommandOptions {
  /** Path to docs directory (default: .docs/) */
  docsPath?: string;
}

/**
 * Run the validate command
 */
export async function validateCommand(
  options: ValidateCommandOptions = {}
): Promise<void> {
  const docsPath = options.docsPath ?? DEFAULT_DOCS_PATH;
  const docsRoot = resolve(process.cwd(), docsPath);

  console.log(`Validating docs in: ${docsRoot}\n`);

  // Build context (discovers and loads all doc files)
  // projectRoot is the parent of docsRoot (the project containing .docs/)
  const projectRoot = dirname(docsRoot);
  let context;
  try {
    context = await buildValidationContext(docsRoot, {
      projectRoot,
    });
  } catch (error) {
    if (error instanceof Error) {
      console.error(`Error: ${error.message}`);
    }
    process.exit(1);
  }

  if (context.files.length === 0) {
    console.log("No documentation files found.");
    process.exit(0);
  }

  // Run validation pipeline
  const pipeline = new ValidationPipeline();
  const result = pipeline.run(context);

  // Output errors
  if (result.errors.length > 0) {
    console.error("Errors:\n");
    for (const error of result.errors) {
      const location = error.line ? `:${error.line}` : "";
      console.error(`  ${error.file}${location}`);
      console.error(`    [${error.rule}] ${error.message}`);
      if (error.suggestion) {
        console.error(`    Suggestion: ${error.suggestion}`);
      }
      console.error();
    }
  }

  // Output warnings
  if (result.warnings.length > 0) {
    console.log("Warnings:\n");
    for (const warning of result.warnings) {
      const location = warning.line ? `:${warning.line}` : "";
      console.log(`  ${warning.file}${location}`);
      console.log(`    [${warning.rule}] ${warning.message}`);
      console.log();
    }
  }

  // Summary
  console.log(
    `Checked ${result.filesChecked} file${result.filesChecked === 1 ? "" : "s"} with ${result.rulesRun.length} rule${result.rulesRun.length === 1 ? "" : "s"}`
  );
  console.log(
    `Found ${result.errors.length} error${result.errors.length === 1 ? "" : "s"}, ${result.warnings.length} warning${result.warnings.length === 1 ? "" : "s"}\n`
  );

  // Generate docs.md index only on success
  if (result.valid) {
    console.log("Generating docs.md index...");
    await writeDocsIndex(docsRoot, context.files);
    console.log(`Created ${docsPath}/docs.md\n`);

    // Inject into CLAUDE.md
    const docsContent = generateDocsIndex(context.files);
    const injectResult = await injectIntoClaudeMd(docsRoot, docsContent);

    if (injectResult.success) {
      const actionMsg =
        injectResult.action === "created"
          ? "Created"
          : injectResult.action === "replaced"
            ? "Updated"
            : "Appended to";
      console.log(`${actionMsg} CLAUDE.md with docs section\n`);
    } else {
      console.error(`Error: Could not update CLAUDE.md: ${injectResult.error}`);
      console.error(
        "Please fix the markers in CLAUDE.md and re-run validation.\n"
      );
      process.exit(1);
    }

    process.exit(0);
  } else {
    console.log("Fix errors before generating docs.md index\n");
    process.exit(1);
  }
}
