# documentation-templates Specification

## Purpose
TBD - created by archiving change add-architecture-templates. Update Purpose after archive.
## Requirements
### Requirement: Architecture Template Coverage

The architecture template category SHALL include templates for operational architecture concerns beyond structural design.

#### Scenario: Deployment documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** a `deployment.md` template is available covering environments, CI/CD, and infrastructure topology

#### Scenario: Observability documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** an `observability.md` template is available covering logging, metrics, tracing, and alerting

#### Scenario: Resilience documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** a `resilience.md` template is available covering failure handling, circuit breakers, and disaster recovery

#### Scenario: Event architecture documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** an `events.md` template is available covering event-driven patterns, message queues, and pub/sub

#### Scenario: Caching documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** a `caching.md` template is available covering cache strategies, invalidation, and caching layers

#### Scenario: Concurrency documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** a `concurrency.md` template is available covering threading models, async patterns, and race condition prevention

#### Scenario: State management documentation available

- **WHEN** a user initializes docs for the architecture category
- **THEN** a `state.md` template is available covering state management across the system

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

