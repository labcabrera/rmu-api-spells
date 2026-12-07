# Persistence

This document describes how rmu-api-spells stores its data. It is intended for developers and for whoever administers the database.

## Database

MongoDB, reached through Mongoose with the connection string of `RMU_MONGO_SPELLS_URI`. Locally it is the `rmu-mongo` container started from rmu-platform. The end-to-end tests use an in-memory server.

## Schema ownership

The service owns the `rmu-spells` database. No other application reads or writes it at run time: the other RMU APIs get this data through the REST API. The catalog of the rulebooks is loaded into it by import scripts kept outside this repository.

## Data model

Spell lists and spells carry `id`, `owner`, `accessType`, `entitySource`, `version`, `createdAt` and `updatedAt`.

| Collection | Content |
| --- | --- |
| `spell-lists` | Spell lists: name, realms, type, profession of a base list, and the code and section of a rulebook list. Indexed by `name` and by `code`. |
| `spells` | Spells: the `spellListId` of their list, name, level, casting data, effects and alchemy data. Indexed by `spellListId` and `level`. |
| `alchemy-tables` | One document, `alchemy`, with the ten failure tables and the cost multipliers of the power levels. |

A spell points to its list by id. Who reads and changes a spell is decided by its list, so the list is loaded with it. A list that still has spells cannot be deleted, and when the origin of a list changes its spells are updated to the same one.

Writes of lists and spells use optimistic concurrency: an update is applied only while the stored `version` is still the one that was loaded, and each write adds one to it. The service never writes the alchemy tables.

Documents written by earlier versions of the service are still read: the spell data is converted to the current shape when it is loaded.

## Migrations

The service runs no migrations at start-up. Mongoose creates the collections and indexes it declares. Changes to stored documents are scripts applied with `make mongo-migrate` of rmu-platform, which records the ones already run.

## Data retention

Data is kept until its owner or an administrator deletes it. There is no scheduled purge.
