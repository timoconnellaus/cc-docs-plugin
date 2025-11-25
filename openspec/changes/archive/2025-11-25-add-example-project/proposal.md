# Change: Add Example Project for Documentation Testing

## Why
The docs-manager plugin needs a realistic example project to test and demonstrate the documentation creation workflow. Currently there's no reference implementation to validate that architecture docs, package docs, and procedure docs work correctly across different project types.

## What Changes
- Add a new `examples/task-tracker/` directory containing a minimal but realistic example project
- The example is a simple task tracker CLI with enough complexity to exercise all documentation categories
- Include a README explaining how to use it for testing the docs-manager plugin

## Impact
- Affected specs: `cli` (new subcommand to scaffold example project)
- Affected code: New directory `examples/task-tracker/`
- No breaking changes

## Example Project Design

### Why a Task Tracker?
A task tracker CLI provides:
- **Architecture**: Clear separation (CLI → services → storage)
- **Packages**: External dependencies (file storage, date handling)
- **Procedures**: Common workflows (setup, deployment, adding features)
- **Data**: Storage schema and migrations
- **API**: CLI command interface
- **Testing**: Unit and integration test patterns

### Project Structure
```
examples/task-tracker/
├── README.md              # Setup and usage instructions
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript config
├── src/
│   ├── cli.ts             # CLI entry point
│   ├── commands/          # CLI command handlers
│   │   ├── add.ts
│   │   ├── list.ts
│   │   ├── complete.ts
│   │   └── delete.ts
│   ├── services/          # Business logic
│   │   ├── task-service.ts
│   │   └── storage-service.ts
│   ├── models/            # Data types
│   │   └── task.ts
│   └── utils/             # Helpers
│       └── date.ts
├── tests/                 # Test files
│   └── task-service.test.ts
└── .docs/                 # Empty docs directory for testing
    └── .gitkeep
```

### Features to Document
1. **Architecture**: 3-layer design (CLI → Service → Storage)
2. **Packages**: Dependencies like `commander`, file-based storage
3. **Procedures**: "How to add a new command", "How to run tests"
4. **Data**: Task schema with id, title, status, dates
5. **API**: CLI commands and their options
6. **Testing**: Test patterns and coverage
