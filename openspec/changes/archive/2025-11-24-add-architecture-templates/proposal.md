# Change: Add Architecture Documentation Templates

## Why

The current architecture templates cover core structural concerns (components, layers, data flow) but miss operational architecture topics that are essential for understanding production systems. Teams need guidance on deployment, observability, resilience, and other runtime concerns.

## What Changes

- Add `deployment.md` template for environments, CI/CD, infrastructure topology
- Add `observability.md` template for logging, metrics, tracing, alerting
- Add `resilience.md` template for failure handling, circuit breakers, disaster recovery
- Add `events.md` template for event-driven patterns, message queues, pub/sub
- Add `caching.md` template for cache strategies, invalidation, layers
- Add `concurrency.md` template for threading model, async patterns
- Add `state.md` template for state management across the system
- Update `index.md` to reference new sub-documents

## Impact

- Affected specs: documentation-templates (new)
- Affected code: `plugins/docs-manager/templates/architecture/`
