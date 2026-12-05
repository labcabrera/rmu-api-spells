# RMU Engine Spell API

REST API for RMU spell services.

This project is part of RMU Online: https://github.com/labcabrera/rmu-platform

> [!WARNING]
> **This application is an independent project developed by fans of Rolemaster Unified. It is not affiliated with, endorsed by, or licensed by Iron Crown Enterprises (ICE), the owners of the Rolemaster intellectual property.**
> **All Rolemaster trademarks, game systems, and materials are the property of Iron Crown Enterprises. This software is provided for personal, non-commercial use only. If you enjoy Rolemaster, please support the official publications and content from ICE.**

## Description

The RMU Engine Spell API provides a RESTful interface for accessing spell data and services related to Rolemaster Unified (RMU). It allows clients to retrieve information about spells, their effects, and other related data.

## Development

This API follows the platform and conventions of [rmu-api-core](https://github.com/labcabrera/rmu-api-core) (workspace
spec 020): Node.js 24 (`nvm use`), pnpm 10 through corepack, native ESM with relative `.js` imports, SWC build, Vitest
and the hexagonal + CQRS layout of core's README (**Project layout**, **HTTP contract**).

```bash
cp .env.example .env   # host ports of the rmu-platform infrastructure (make up-infra)
pnpm install
pnpm start:dev         # http://localhost:3009, Swagger UI on /api-docs, OpenAPI JSON on /api-spec
make check             # lint, typecheck, unit and e2e tests
```

| Command | What it does |
| --- | --- |
| `pnpm build` / `pnpm typecheck` | SWC build to `dist/` / `tsc --noEmit` |
| `pnpm lint` / `pnpm format` | typed ESLint + Prettier / Prettier over `src` and `test` |
| `pnpm test` | unit tests (`test/unit`) |
| `pnpm test:e2e` | one file per resource booting `AppModule` against mongodb-memory-server, with tokens signed against a local JWKS; calls to other APIs and the Kafka producer are replaced (`test/e2e/support`) |
| `pnpm test:cov` | unit and e2e tests with the coverage thresholds of `vitest.config.ts` (what CI runs) |
| `make docker-build` / `make docker-run` | image `labcabrera/rmu-api-spells:latest` (`node:24-bookworm-slim`, `node` user, `HEALTHCHECK`); `docker-run` needs `.env.docker` |
| `make create-release` | semantic-release from a clean `develop` into `master` |

The Joi schema in `src/config/env.schema.ts` fails startup on a missing required variable. Besides `PORT` (`3009`),
`LOG_LEVEL` (`info`) and `RMU_MONGO_SPELLS_URI`, the HTTP layer reads `RMU_CORS_ORIGINS` (empty: no CORS, browsers come through the
gateway), `RMU_THROTTLE_LIMIT` / `RMU_THROTTLE_TTL_MS` (`300` per `60000` ms and client IP, `0` turns it off) and
`RMU_TRUST_PROXY` (`loopback, linklocal, uniquelocal`).

Errors answer `{ statusCode, error, code, message, timestamp, path }`. Responses carry the `version` of the entity and a
`PATCH` may send it back: a stale one is a 409 `version-conflict`. `size` goes up to 100.
Open problems found during the migration are listed in `docs/reports/api-template-rollout-findings.md` of the workspace.
