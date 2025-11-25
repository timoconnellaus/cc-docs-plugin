# Change: Add validate command to CLI

## Why

The docs-manager CLI currently lacks the ability to validate documentation structure before it's used for context injection. Without validation, users may create docs that are too long (overwhelming context), have broken links (confusing references), or lack proper structure. A validate command ensures documentation quality and generates the required `docs.md` index file.

## What Changes

- Add `validate` command to CLI with optional path argument (default: `.docs/`)
- Implement validation rule system with two initial rules:
  - **line-count**: Docs must be ≤50 lines (excluding YAML frontmatter)
  - **relative-paths**: Relative path references (`./path.md`, `../path.md`) must point to existing files
- Generate `docs.md` index file at docs root on successful validation
- Set up bun test infrastructure for testing validation logic
- **BREAKING**: None

## Impact

- Affected specs: `cli` (new capability)
- Affected code:
  - `src/cli.ts` - Add validate command routing
  - `src/validation/*` - New validation pipeline and rules (new files)
  - `src/commands/validate.ts` - Command orchestrator (new file)
  - `src/generators/docs-index.ts` - Index generator (new file)
  - `src/utils/*` - Frontmatter and markdown utilities (new files)
  - `tests/**/*` - New test suite (new files)
  - `package.json` - Add test script
