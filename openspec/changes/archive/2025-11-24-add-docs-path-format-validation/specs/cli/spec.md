## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Relative Path Validation Rule

The validate command SHALL verify that all relative path references to other documentation files point to existing files. Links using `.docs/{full path}` format SHALL be resolved from the project root.

#### Scenario: Valid .docs/ link passes

- **WHEN** a doc contains `[text](.docs/architecture/index.md)` and the file exists at `{project-root}/.docs/architecture/index.md`
- **THEN** the relative-paths rule passes

#### Scenario: Broken .docs/ link fails

- **WHEN** a doc contains `[text](.docs/missing.md)` and `{project-root}/.docs/missing.md` does not exist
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
