# Integrations

This document describes the external APIs rmu-api-spells consumes. It is intended for developers of the service and of the APIs it calls.

## Overview

The effects of a spell may name statuses, such as the condition a spell causes or the one it cures. Those statuses are effect types, which rmu-api-core owns. When a spell is created, or its effects are changed, the service checks that every status it names is an effect type.

The call is a synchronous REST call that carries the `Authorization` header of the request, so it runs with the token of the user who saves the spell. The ids of the effect types are kept in memory for five minutes, and are read again before that when a spell names a status that is not among them. The call has a timeout of `RMU_HTTP_TIMEOUT_MS`: when rmu-api-core does not answer in time the request ends with `504` `upstream-timeout`, and when it fails with `502`, so a spell is never saved unchecked.

The client is `src/modules/spells/infrastructure/http/core.effect-type-catalog.adapter.ts`, behind the `EffectTypeCatalog` port. It uses `shared/infrastructure/http/http-client.ts`.

## Consumed APIs

| API | Purpose | Owner | Contract |
| --- | --- | --- | --- |
| rmu-api-core | The catalog of effect types (`GET /v1/effect-types`), to check the statuses of the effects of a spell. | RMU Engine | `docs/apis/provided/rmu-api-core-v1.yaml` of rmu-api-core. |

The contract is not copied to `docs/apis/consumed/`.

The `professionId` of a base list is an id of rmu-api-core too, but the service stores it without checking it.

## Consumers of this API

The RMU Engine frontends, and rmu-api-strategic, which reads the spell lists and the alchemy tables.
