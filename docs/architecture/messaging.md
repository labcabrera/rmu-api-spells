# Messaging

This document describes the Kafka topics rmu-api-spells produces. It is intended for developers of the service and of the services that read its events.

## Overview

The service publishes an event whenever a spell list or a spell is created, updated or deleted. It consumes no topic. There is no AsyncAPI contract for these topics yet.

Every event is JSON with the same envelope: `eventType`, `eventVersion`, `eventTime`, `producer` (the value of `RMU_KAFKA_CLIENT_ID`) and `data` with the state of the entity.

## Produced topics

Topic names are `internal.rmu-spells.<aggregate>.<event>.v1`.

| Topic | Key | Schema | Contract |
| --- | --- | --- | --- |
| `internal.rmu-spells.spell-list.{created,updated,deleted}.v1` | None | JSON, the spell list | None |
| `internal.rmu-spells.spell.{created,updated,deleted}.v1` | None | JSON, the spell | None |

An update that changes nothing publishes no event. The spells whose origin changes because their list changed it get no event of their own.

## Consumed topics

None. The service joins Kafka with the consumer group of `RMU_KAFKA_CONSUMER_GROUP_ID`, but it subscribes to no topic.

## Delivery and ordering

Messages have no key. The producer chooses the partition itself, from a hash of the entity id over `RMU_KAFKA_DEFAULT_PARTITIONS`, so the events of one entity keep their order.

Events are published after the change is saved, outside any transaction. A publication that fails is logged and the request succeeds, so a consumer can miss an event.

## Error handling

The service defines no dead letter topics and no retry topics.
