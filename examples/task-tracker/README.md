# Task Tracker CLI

A simple task tracker CLI for testing docs-manager documentation workflows.

## Purpose

This example project provides a realistic codebase for testing the docs-manager plugin's documentation creation and injection features. It includes:

- **3-layer architecture**: CLI → Services → Storage
- **External dependencies**: commander for CLI parsing
- **Data persistence**: File-based JSON storage
- **TypeScript**: Strict mode with proper types
- **Tests**: Basic unit tests with bun:test

## Setup

```bash
cd examples/task-tracker
bun install
```

## Usage

```bash
# Add a task
bun run dev add "Buy groceries"

# List all tasks
bun run dev list

# List only pending tasks
bun run dev list --status pending

# Complete a task (use ID prefix)
bun run dev complete abc123

# Delete a task
bun run dev delete abc123
```

## Project Structure

```
src/
├── cli.ts              # Entry point, sets up commander
├── commands/           # CLI command handlers
│   ├── add.ts          # Add new task
│   ├── list.ts         # List tasks with optional filter
│   ├── complete.ts     # Mark task as completed
│   └── delete.ts       # Remove a task
├── services/           # Business logic layer
│   ├── task-service.ts # Task CRUD operations
│   └── storage-service.ts # File-based persistence
├── models/             # Data types
│   └── task.ts         # Task interface and factory
└── utils/              # Helper functions
    └── date.ts         # Date formatting utilities
```

## Testing with docs-manager

1. Navigate to this directory
2. Run the docs-manager CLI to create documentation:
   ```bash
   docs init
   docs create architecture
   docs create packages
   docs create procedures
   ```
3. Review generated docs in `.docs/` directory

## Running Tests

```bash
bun test
```

## Data Storage

Tasks are stored in `~/.task-tracker/tasks.json`.
