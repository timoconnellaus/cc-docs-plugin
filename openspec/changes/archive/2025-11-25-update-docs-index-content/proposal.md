# Change: Enhanced docs.md Index Content

## Why
The current docs.md index only provides a flat list of links. Claude Code needs richer context upfront to understand project architecture without requiring multiple file reads.

## What Changes
- **BREAKING**: docs.md format changes from simple link list to structured content
- Include full contents of architecture/index.md inline
- List all architecture sub-files after the architecture content
- List all packages in a dedicated section

## Impact
- Affected specs: cli (Documentation Index Generation requirement)
- Affected code: `src/generators/docs-index.ts`
