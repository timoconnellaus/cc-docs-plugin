# Change: Add `.docs/` Path Format Validation

## Why
Documentation files currently allow relative links like `./other.md` which are ambiguous and break when files move. Enforcing `.docs/{full path}` format (e.g., `.docs/architecture/components.md`) makes links explicit and portable across the documentation structure.

## What Changes
- Add new `link-format` validation rule that enforces `.docs/{full path}` format for all markdown links
- Modify `relative-paths` rule to resolve `.docs/` prefixed paths from project root instead of current file directory
- Add `projectRoot` option to validation context
- Update template examples to use `.docs/` path format

## Impact
- Affected specs: `cli` (new validation rule)
- Affected code:
  - `src/validation/types.ts` - add `projectRoot` option
  - `src/commands/validate.ts` - pass project root
  - `src/validation/rules/link-format.ts` - new rule
  - `src/validation/rules/relative-paths.ts` - handle `.docs/` path resolution
  - `src/validation/rules/index.ts` - register new rule
  - `plugins/docs-manager/templates/architecture/index.md` - update example links
