# Architecture

This document describes how rmu-api-spells is built: its architectural style, components, technology and dependencies. It is intended for developers and architects working on or reviewing the service.

## Overview

rmu-api-spells keeps the spell catalog of RMU Engine. A spell list groups the spells of one or two realms, and is open, closed, evil or the base list of a profession. A spell belongs to a list and has a level, the data of how it is cast (type, power points, range, area, duration and resistance roll), a list of effects that says what it does to its targets and, when it is alchemical, how it is embedded in an item. The service also serves the alchemy tables: the failure tables of the alchemical spells and the cost multipliers of the power levels.

The catalog holds the lists and spells of the rulebooks, which only an administrator changes, and the ones each user creates. The rulebook data is not part of this repository: it is imported into the database.

## Architectural style

The service follows hexagonal architecture with CQRS, on the template of rmu-api-core. Each feature is a module under `src/modules/<feature>/` with four layers:

- `domain`: aggregates, value objects and events. It imports nothing from the other layers.
- `application`: commands, queries and their handlers under `cqrs/`, and the ports the handlers depend on under `ports/`.
- `infrastructure`: adapters of the ports, such as Mongo repositories, the permission checks and the client of rmu-api-core.
- `interfaces`: REST controllers with their DTOs under `http/`.

Dependencies point inwards. Ports are interfaces with a `Symbol` token exported next to them, and each module binds the token to its adapter.

`src/modules/shared/` holds what every module uses: the base aggregate and repository, the domain event publisher, RSQL search, the JWT strategy and guard, the permission rules of an entity, the HTTP client and the error filter.

## Context

![C4 context](../diagrams/c4-context.svg)

Source: [c4-context.puml](../diagrams/c4-context.puml). Players and game masters use the RMU Engine frontends, which call this API through the gateway. rmu-api-strategic reads the spell lists and the alchemy tables. The service reads the effect types from rmu-api-core, stores its data in MongoDB, validates tokens issued by Keycloak and publishes events to Kafka.

## Components

![C4 components](../diagrams/c4-component.svg)

Source: [c4-component.puml](../diagrams/c4-component.puml).

| Component | Responsibility |
| --- | --- |
| REST controllers | Expose the operations of the [OpenAPI contract](../apis/provided/rmu-api-spells-v1.yaml), validate requests and map results to response DTOs. |
| Authentication | Validates access tokens. |
| Command and query handlers | Run the use cases of each module. |
| Permission checks | Decide who reads, creates, changes and deletes a list or a spell, and filter the searches. |
| Domain model | Spell lists and spells, with the rules that keep them valid. |
| Repository adapters | Load and save aggregates in MongoDB with a version check. |
| Domain event publisher | Publishes the events of the aggregates to Kafka. |
| Effect type client | Reads the effect types of rmu-api-core to check the statuses a spell names. |

The modules are `spell-lists`, `spells` and `alchemy-tables`.

## Technology stack

| Technology | Version | Purpose |
| --- | --- | --- |
| Node.js | 24 | Runtime. |
| TypeScript | 6 | Language, as ES modules. |
| NestJS | 12 | Application framework, with its CQRS, microservices, Swagger, Terminus and throttler modules. |
| Mongoose | 9 | MongoDB object modelling. |
| kafkajs | 2 | Kafka producer. |
| Passport JWT and jwks-rsa | 4 | Access token validation. |
| Joi | 18 | Validation of the environment at start-up. |
| SWC | 1 | Build, without type checking. |
| Vitest | 5 | Unit and end-to-end tests. |
| pnpm | 10 | Package manager. |

## External dependencies

| Dependency | Type | Purpose | Reference |
| --- | --- | --- | --- |
| MongoDB | Database | Stores spell lists, spells and the alchemy tables. | [Persistence](persistence.md) |
| Kafka | Broker | Receives the events of the spell lists and spells. | [Messaging](messaging.md) |
| Keycloak | Identity provider | Issues the access tokens the service validates. | [Security](security.md) |
| rmu-api-core | REST API | Catalog of effect types. | [Integrations](integrations.md) |

## Related decisions

The project has no architectural decision records of its own under `docs/adr/` yet.
