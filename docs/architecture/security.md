# Security

This document describes how rmu-api-spells authenticates and authorizes requests and protects secrets and sensitive data. It is intended for developers and security reviewers.

## Overview

The service exposes a REST API to the RMU Engine frontends and to rmu-api-strategic, publishes Kafka events and calls rmu-api-core. Every REST operation needs a valid access token except `GET /v1/health`, an operational endpoint outside the contract. Requests pass through `helmet`, a request limit per client IP and, when `RMU_CORS_ORIGINS` is set, CORS for those origins only.

## Inbound authentication

REST requests carry an OAuth 2.0 bearer access token issued by the Keycloak realm of RMU. The service validates its RS256 signature against the JWKS of `RMU_IAM_JWK_URI`, its issuer (`RMU_IAM_ISSUER_URI`), its audience (`RMU_IAM_AUDIENCE`) and its expiry. The keys are cached.

## Authorization

Permissions come from the `groups` claim of the token, and from the owner, the access type and the origin of each entity:

| Who | What it allows |
| --- | --- |
| Any signed-in user | Read the public lists and their spells, and the target types. |
| `rmu-user` | Create spell lists, and change and delete the ones they own and their spells. |
| `rmu-treasure-law` | Read the alchemy tables. |
| `rmu-admin` | Everything. |

The rules, by entity:

- A spell list is public or private. Everybody reads a public one; a private one is read by its owner and the administrators. Searches only return what the caller reads.
- A list of origin `user` is changed and deleted by its owner and the administrators. A list of origin `system`, which comes from the rulebooks, is changed only by an administrator, and only an administrator gives a list that origin.
- A spell follows its list: whoever reads the list reads its spells, and whoever changes the list adds, changes, moves and deletes its spells. A spell takes the origin of its list.
- A spell whose list no longer exists follows its own owner, access type and origin.

The checks run in the command and query handlers, through the guard ports of each module (`SpellListGuardPort`, `SpellGuardPort`).

The contract declares the scopes `read` and `write`, but the service does not check scopes.

## Outbound credentials

The call to rmu-api-core carries the access token of the caller. The service holds no credentials of its own for other APIs. The connections to MongoDB and Kafka use what their connection settings carry.

## Secrets management

| Secret | Store | Injection |
| --- | --- | --- |
| `RMU_MONGO_SPELLS_URI` | Environment of the deployment | Environment variable at start-up |

No rotation procedure is defined.

## Sensitive data

The service stores the Keycloak id of the owner of each list and spell. It stores no names, email addresses, passwords or payment data. Error responses carry a stable code and a message, never a stack trace.

The alchemy tables are rulebook content: they are served only to the users of the `rmu-treasure-law` group and to administrators.

## API security profile

Frontend-to-backend for the RMU Engine frontends, which sign in with Authorization Code and PKCE, and backend-to-backend for the calls between RMU APIs. No exceptions are recorded.
