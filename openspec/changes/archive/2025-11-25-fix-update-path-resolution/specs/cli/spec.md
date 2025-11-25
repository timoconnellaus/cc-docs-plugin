## MODIFIED Requirements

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
