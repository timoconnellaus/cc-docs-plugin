# Change: Keyword-Triggered Documentation Injection

## Why

Users currently must manually reference documentation files or rely on Claude discovering them. Automatic injection of relevant documentation based on keywords in the user's prompt would provide immediate, contextual help without requiring users to know what documentation exists.

## What Changes

- Add `keywords` frontmatter field to documentation files (list of trigger strings)
- Add validation rule for `keywords` frontmatter schema
- Add `match` CLI command that scans docs and returns content for matching keywords
- Add `UserPromptSubmit` hook that triggers keyword matching on each user prompt
- Hook outputs matched doc content for Claude to use as context
- Track injected docs per session to prevent duplicate injection (`.tracking/` folder)

## Impact

- Affected specs: `cli`
- Affected code:
  - `src/utils/frontmatter.ts` - Parse keywords as YAML array
  - `src/validation/rules/` - New keywords validation rule
  - `src/commands/` - New `match` command
  - `src/tracking/` - Session tracking for injected docs
  - `plugins/docs-manager/hooks/hooks.json` - Add UserPromptSubmit hook entry
  - `plugins/docs-manager/skills/docs/.tracking/` - Git-ignored tracking state
  - `plugins/docs-manager/skills/docs/.gitignore` - Ignore `.tracking/`
