## ADDED Requirements

### Requirement: Package Documentation Templates

The packages template category SHALL provide templates for documenting external dependencies, covering both how packages work and how they're used in the project.

#### Scenario: Package category index available

- **WHEN** a user initializes docs for the packages category
- **THEN** an `index.md` template is available explaining the package documentation structure

#### Scenario: Package template covers reference documentation

- **WHEN** documenting a package
- **THEN** the template includes a section for package reference covering:
  - Core concepts and terminology
  - Key APIs and patterns
  - Configuration options
  - Common gotchas

#### Scenario: Package template covers project usage

- **WHEN** documenting a package
- **THEN** the template includes a section for project-specific usage covering:
  - Why the package was chosen
  - How it's configured in this project
  - Usage patterns and conventions
  - Integration points with other code

#### Scenario: Simple package documentation

- **WHEN** a package requires minimal documentation
- **THEN** a single `<package-name>.md` file can be created under the packages category
- **AND** the file follows the dual-section structure (reference + usage)

#### Scenario: Complex package documentation with subfolders

- **WHEN** a package requires extensive reference documentation exceeding the 500-line file limit
- **THEN** a `<package-name>/` subdirectory can be created under the packages category
- **AND** the subdirectory can contain arbitrarily nested subfolders for organizing topics
- **AND** each subfolder can contain an `index.md` and topic-specific files

#### Scenario: Package index hierarchy

- **WHEN** package documentation uses nested subfolders
- **THEN** the hierarchy follows: `docs.md` → `packages/index.md` → `packages/<pkg>/index.md` → `packages/<pkg>/<subfolder>/index.md`
- **AND** each level's index links to its children
