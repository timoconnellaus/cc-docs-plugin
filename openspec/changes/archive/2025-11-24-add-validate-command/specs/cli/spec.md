## ADDED Requirements

### Requirement: Validate Command

The CLI SHALL provide a `validate` command that validates documentation files and generates a docs.md index.

#### Scenario: Validate with default path

- **WHEN** user runs `docs-context validate` without arguments
- **THEN** the CLI validates all `.md` files in `.docs/` directory
- **AND** outputs validation results to stdout

#### Scenario: Validate with explicit path

- **WHEN** user runs `docs-context validate /path/to/docs`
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

The validate command SHALL enforce a maximum line count of 50 lines per documentation file, excluding YAML frontmatter.

#### Scenario: File under limit passes

- **WHEN** a doc file has 50 or fewer lines (excluding frontmatter)
- **THEN** the line-count rule passes

#### Scenario: File over limit fails

- **WHEN** a doc file has more than 50 lines (excluding frontmatter)
- **THEN** the line-count rule fails
- **AND** error message includes actual line count

#### Scenario: Frontmatter excluded from count

- **WHEN** a doc file has YAML frontmatter (delimited by `---`)
- **THEN** frontmatter lines are excluded from the line count

### Requirement: Relative Path Validation Rule

The validate command SHALL verify that all relative path references to other documentation files point to existing files.

#### Scenario: Valid relative link passes

- **WHEN** a doc contains `[text](./other.md)` and `./other.md` exists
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

The validate command SHALL generate a `docs.md` file listing all documentation files when validation succeeds.

#### Scenario: Index includes all docs

- **WHEN** validation passes
- **THEN** `docs.md` contains links to all validated `.md` files

#### Scenario: Index excludes itself

- **WHEN** generating `docs.md`
- **THEN** `docs.md` is not included in its own listing
