# Change: Fix .docs/ Path Resolution

## Why
When validating docs from a subdirectory (e.g., `examples/task-tracker/.docs`), the `.docs/` links fail validation because `projectRoot` is set to `process.cwd()` instead of the parent of the docs folder.

## What Changes
- Set `projectRoot` to the parent directory of `docsRoot` instead of `process.cwd()`
- This ensures `.docs/` paths resolve correctly regardless of where the CLI is invoked from

## Impact
- Affected specs: cli (Relative Path Validation Rule)
- Affected code: `src/commands/validate.ts`
