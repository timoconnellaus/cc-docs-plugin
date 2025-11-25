# Change: Add Package Documentation Templates

## Why

Projects rely on external packages, but documentation about how those packages work and how they're specifically used within the project is often scattered or non-existent. This leads to Claude Code lacking critical context about dependencies when assisting with code that uses them.

## What Changes

- Add a new `packages` template category for documenting project dependencies
- Template structure captures two distinct concerns:
  - **Package reference** - How the package works (sourced from official docs)
  - **Project usage** - How the package is specifically used in this project
- Support both simple (single file) and complex (nested subfolders) package documentation
- Auto-generate `index.md` at each subfolder level via validate command
- **BREAKING**: Increase file line limit from 50 to 500 lines

## Impact

- Affected specs: `documentation-templates`, `cli`
- Affected code:
  - `plugins/docs-manager/templates/packages/` (new directory)
  - `src/cli.ts` (validate command changes)
- New template files needed: `index.md`, simple package template, complex package template with subfolders
