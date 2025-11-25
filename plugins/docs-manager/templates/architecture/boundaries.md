# System Boundaries

<!--
Define what is inside and outside the scope of this system.
Clarify responsibilities and interfaces with external systems.
-->

## System Scope

### In Scope

<!--
What does this system handle?
- Feature X
- Process Y
- Data Z
-->

### Out of Scope

<!--
What does this system NOT handle?
These might be handled by other systems or are explicitly excluded.
-->

## External Dependencies

### Upstream Systems

<!--
Systems that provide data/services to this system.

| System | What It Provides | Interface |
|--------|------------------|-----------|
| Auth Service | User authentication | REST API |
| ... | ... | ... |
-->

### Downstream Systems

<!--
Systems that consume data/services from this system.

| System | What It Consumes | Interface |
|--------|------------------|-----------|
| Analytics | Event data | Webhooks |
| ... | ... | ... |
-->

## API Boundaries

### Public APIs

<!--
What APIs does this system expose externally?
- Who can access them?
- What guarantees do we make?
-->

### Internal APIs

<!--
What APIs are internal only?
- What stability guarantees exist?
-->

## Data Boundaries

<!--
What data does this system own vs. reference from other systems?
- Owned data: ...
- Referenced data: ...
-->
