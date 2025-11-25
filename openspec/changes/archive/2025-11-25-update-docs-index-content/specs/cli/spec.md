## MODIFIED Requirements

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
