# Event Architecture

<!--
Document the event-driven aspects of the system.
-->

## Event Types

<!--
What events flow through the system?
- Domain events (OrderPlaced, UserRegistered)
- Integration events (between services)
- System events (deployment, scaling)
-->

## Message Broker

<!--
What message infrastructure is used?
- Technology (Kafka, RabbitMQ, SQS, etc.)
- Topic/queue structure
- Partitioning strategy
-->

## Event Schema

<!--
How are events structured?
- Schema format (JSON, Avro, Protobuf)
- Schema registry/versioning
- Required fields (id, timestamp, type)
-->

## Producers

<!--
What components produce events?
- Event ownership
- Publishing patterns (sync vs async)
- Delivery guarantees
-->

## Consumers

<!--
What components consume events?
- Consumer groups
- Processing guarantees (at-least-once, exactly-once)
- Error handling and dead letter queues
-->

## Event Sourcing

<!--
If applicable, how is event sourcing implemented?
- Aggregate boundaries
- Event store
- Projections/read models
-->
