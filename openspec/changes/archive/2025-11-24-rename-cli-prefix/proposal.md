# Change: Rename CLI command prefix from docs-context to docs

## Why

Shorter, cleaner command prefix improves usability while remaining descriptive.

## What Changes

- Replace `docs-context` with `docs` in all usage messages
- Update spec scenarios to reflect new prefix
- Update tests to expect new prefix

## Impact

- Affected specs: cli
- Affected code: src/cli.ts, tests/integration/update-command.test.ts
