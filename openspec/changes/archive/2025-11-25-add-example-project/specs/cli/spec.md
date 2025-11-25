## ADDED Requirements

### Requirement: Example Project
The CLI SHALL include an example project in `examples/task-tracker/` that demonstrates a realistic project structure suitable for testing documentation creation workflows.

#### Scenario: Example project exists
- **WHEN** a user clones the docs-manager repository
- **THEN** the `examples/task-tracker/` directory contains a complete, runnable task tracker CLI

#### Scenario: Example project is self-contained
- **WHEN** a user runs `bun install` in `examples/task-tracker/`
- **THEN** all dependencies are installed and the project can run independently

#### Scenario: Example project has testable documentation surface
- **WHEN** a user wants to test docs-manager on the example project
- **THEN** the example project has clear architecture layers, external dependencies, and common procedures that can be documented
