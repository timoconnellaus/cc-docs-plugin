## ADDED Requirements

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

## MODIFIED Requirements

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
