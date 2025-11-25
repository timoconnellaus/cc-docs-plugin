## ADDED Requirements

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
