## MODIFIED Requirements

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
