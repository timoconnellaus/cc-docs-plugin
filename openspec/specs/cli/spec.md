# cli Specification

## Purpose
TBD - created by archiving change add-validate-command. Update Purpose after archive.
## Requirements
### Requirement: Validate Command

The CLI SHALL provide a `validate` command that validates documentation files and generates a docs.md index.

#### Scenario: Validate with default path

- **WHEN** user runs `docs validate` without arguments
- **THEN** the CLI validates all `.md` files in `.docs/` directory
- **AND** outputs validation results to stdout

#### Scenario: Validate with explicit path

- **WHEN** user runs `docs validate /path/to/docs`
- **THEN** the CLI validates all `.md` files in the specified directory
- **AND** outputs validation results to stdout

#### Scenario: Successful validation generates index

- **WHEN** all validation rules pass
- **THEN** the CLI generates `docs.md` at the docs root
- **AND** exits with code 0

#### Scenario: Failed validation prevents index generation

- **WHEN** any validation rule fails
- **THEN** the CLI does NOT generate `docs.md`
- **AND** exits with code 1
- **AND** outputs error details to stderr

### Requirement: Line Count Validation Rule

The validate command SHALL enforce a maximum line count of 500 lines per documentation file, excluding YAML frontmatter.

#### Scenario: File under limit passes

- **WHEN** a doc file has 500 or fewer lines (excluding frontmatter)
- **THEN** the line-count rule passes

#### Scenario: File over limit fails

- **WHEN** a doc file has more than 500 lines (excluding frontmatter)
- **THEN** the line-count rule fails
- **AND** error message includes actual line count and suggests splitting into subfolders

#### Scenario: Frontmatter excluded from count

- **WHEN** a doc file has YAML frontmatter (delimited by `---`)
- **THEN** frontmatter lines are excluded from the line count

### Requirement: Relative Path Validation Rule

The validate command SHALL verify that all relative path references to other documentation files point to existing files. Links using `.docs/{full path}` format SHALL be resolved from the parent directory of the docs folder being validated.

#### Scenario: Valid .docs/ link passes

- **WHEN** a doc contains `[text](.docs/architecture/index.md)` and the file exists at `{docs-parent}/.docs/architecture/index.md`
- **THEN** the relative-paths rule passes

#### Scenario: Broken .docs/ link fails

- **WHEN** a doc contains `[text](.docs/missing.md)` and `{docs-parent}/.docs/missing.md` does not exist
- **THEN** the relative-paths rule fails
- **AND** error message includes the broken path and line number

#### Scenario: Valid relative link passes

- **WHEN** a doc contains `[text](./other.md)` and `./other.md` exists relative to the current file
- **THEN** the relative-paths rule passes

#### Scenario: Broken relative link fails

- **WHEN** a doc contains `[text](./missing.md)` and `./missing.md` does not exist
- **THEN** the relative-paths rule fails
- **AND** error message includes the broken path and line number

#### Scenario: Absolute URLs ignored

- **WHEN** a doc contains `[text](https://example.com)`
- **THEN** the link is ignored by relative-paths rule

#### Scenario: Anchor-only links ignored

- **WHEN** a doc contains `[text](#section)`
- **THEN** the link is ignored by relative-paths rule

### Requirement: Documentation Index Generation

The validate command SHALL generate a `docs.md` file with enhanced content structure when validation succeeds.

#### Scenario: Architecture content embedded

- **WHEN** validation passes and `architecture/index.md` exists
- **THEN** `docs.md` includes the full content of `architecture/index.md` under an "## Architecture" section

#### Scenario: Architecture sub-files listed

- **WHEN** validation passes and `architecture/` contains files other than `index.md`
- **THEN** `docs.md` lists all architecture sub-files as links after the embedded architecture content

#### Scenario: Packages listed

- **WHEN** validation passes and `packages/` directory contains documentation
- **THEN** `docs.md` includes a "## Packages" section listing all packages

#### Scenario: Other categories listed

- **WHEN** validation passes and other category directories exist
- **THEN** `docs.md` includes sections for each category with links to their files

#### Scenario: Index excludes itself

- **WHEN** generating `docs.md`
- **THEN** `docs.md` is not included in its own listing

### Requirement: Link Format Validation Rule

The validate command SHALL enforce that all relative markdown links use the `.docs/{full path}` format.

#### Scenario: Valid .docs/ format link passes

- **WHEN** a doc contains `[text](.docs/architecture/index.md)`
- **THEN** the link-format rule passes

#### Scenario: Relative path format fails

- **WHEN** a doc contains `[text](./other.md)` or `[text](../folder/other.md)`
- **THEN** the link-format rule fails
- **AND** error message indicates the path must use `.docs/{full path}` format

#### Scenario: Implicit relative path fails

- **WHEN** a doc contains `[text](other.md)` without a prefix
- **THEN** the link-format rule fails

#### Scenario: Absolute URLs ignored

- **WHEN** a doc contains `[text](https://example.com)`
- **THEN** the link is ignored by link-format rule

#### Scenario: Anchor-only links ignored

- **WHEN** a doc contains `[text](#section)`
- **THEN** the link is ignored by link-format rule

### Requirement: Subfolder Index Generation

The validate command SHALL auto-generate `index.md` files for subfolders within documentation categories.

#### Scenario: Package subfolder index generated

- **WHEN** validation runs on a docs directory containing `packages/<pkg-name>/` subdirectory
- **THEN** an `index.md` is generated inside `packages/<pkg-name>/` listing all files and subfolders

#### Scenario: Nested subfolder index generated

- **WHEN** validation runs on a docs directory containing `packages/<pkg-name>/<subfolder>/`
- **THEN** an `index.md` is generated inside each nested subfolder listing its contents

#### Scenario: Category index includes package subfolders

- **WHEN** validation generates `packages/index.md`
- **THEN** it includes links to both simple package files (`<pkg>.md`) and package folders (`<pkg>/index.md`)

#### Scenario: Root docs.md reflects hierarchy

- **WHEN** validation generates `docs.md`
- **THEN** it links to `packages/index.md`
- **AND** the full hierarchy is navigable from the root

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

