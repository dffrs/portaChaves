# Database model — how everything connects

## TL;DR

```
floor ──1:N──> door <──N:1── zone
  │              │              │
  └──N:M── floor_zone ──M:N─────┘
                 │
                 │  (a door's floor_id + zone_id must be a pair
                 │   that exists in floor_zone)
                 ▼
door ──1:N──> key <──N:1── locker
                │
                └──N:1── status
```

- A **door** sits on exactly **one floor** and in exactly **one zone**.
- A **floor** can have many **zones**, and a **zone** can span many **floors**
  (many-to-many through `floor_zone`).
- A **key** row is a _type/bunch of copies_ of a key for one door, stored in one
  locker, with one status. `key.quantity` is how many copies live in that locker.
- **Status** is a lookup table: `success`, `warning`, `error`.

## ER diagram

```mermaid
erDiagram
    floor ||--o{ door : "is location of"
    zone  ||--o{ door : "groups"
    floor ||--o{ floor_zone : "has"
    zone  ||--o{ floor_zone : "exists on"
    door  ||--o{ key : "is opened by"
    locker ||--o{ key : "stores"
    status ||--o{ key : "describes"

    floor {
        int id PK
        text name UK "NOT NULL"
    }
    zone {
        int id PK
        text name UK "NOT NULL"
    }
    floor_zone {
        int floor_id PK,FK
        int zone_id PK,FK
    }
    door {
        int id PK
        text name UK "NOT NULL"
        text description
        int floor_id FK "NOT NULL"
        int zone_id FK "NOT NULL"
    }
    key {
        int id PK
        text name "NOT NULL, not unique"
        text description
        int quantity "DEFAULT 1"
        int door_id FK "NOT NULL"
        int locker_id FK "NOT NULL"
        int status_id FK "NOT NULL"
        text status_note
    }
    locker {
        int id PK
        text name UK "NOT NULL"
        text description
    }
    status {
        int id PK
        text name UK "NOT NULL"
    }
```

## Tables, one by one

### `floor`

Physical floor of the building: `Piso -1`, `Piso 0 / 2`, etc.

- `name` is globally unique.
- Deleting a floor cascades: its `floor_zone` rows, its `door` rows, and those
  doors' `key` rows.

### `zone`

Logical area: `Zona A`, `Zona B`, etc.

- `name` is globally unique.
- Deleting a zone cascades: its `floor_zone` rows, its `door` rows, and their keys.

### `floor_zone` (junction table)

Which zones exist on which floors. Composite PK `(floor_id, zone_id)`.

- This is the **N:M link** between `floor` and `zone`.
- Both FKs cascade on delete.
- It is also an **invariant source**: a `door`'s `(floor_id, zone_id)` pair is
  expected to exist here. There is **no composite FK enforcing this at DB level** —
  it is enforced in Go:
  - `CreateDoor`, `EditDoor`, `CreateZone` call `ensureFloorZone()`, which
    auto-inserts the pair if missing (`db/validation.go`).
  - `EditZone` refuses to remove a floor from a zone if that would leave doors
    on a `(floor, zone)` pair no longer in `floor_zone`
    (`ensureZoneFloorsRemovableTx`, returns `ErrInUse`).
- A floor's "zones" and a zone's "floors" are both read from this table.

### `door`

A physical door. Belongs to one floor and one zone (both `NOT NULL`).

- `name` is globally unique (e.g. `ZB 0.01`).
- Deleting a door cascades its `key` rows.
- Read models:
  - `GetDoors` (`db/doors.go`): door + floor + zone + `SUM(key.quantity)`.
  - `GetDoorsForFloor` (`db/floors.go`) and `GetDoorsForZone` (`db/zones.go`)
    power the metadata pages.

### `key` (the center of the domain)

One row = a group of copies of a key for one door, kept in one locker, with one
status. **`key.name` is NOT unique** — the same door can have key rows in
several lockers (the seed does exactly this for `ZB 0.01` and `ZB 0.03`).

- `door_id` (`NOT NULL` → `door`): what the key opens.
- `locker_id` (`NOT NULL` → `locker`): where it is stored.
- `status_id` (`NOT NULL` → `status`): `success` / `warning` / `error`.
- `status_note`: free text.
- `quantity`: number of copies in that locker. Defaults to `1`; seed uses `0`
  (a missing key) too. No validation prevents negative values.
- All three FKs cascade on delete.
- Read models:
  - `GetKeys` (`db/keys.go`): key ⨝ door ⨝ floor ⨝ zone ⨝ locker ⨝ status.
  - `GetKeysForDoor`: same, filtered by door, with summed quantity.
  - `GetArchivesWithKeys` (`db/lockers.go`): `locker LEFT JOIN key`, so empty
    lockers still appear.
  - `GetKeysSummary` (`db/stats.go`): count of key **rows** per status, not
    physical copies.

### `locker`

Key cabinet / chaveiro (`Chaveiro A`…`E`).

- `name` is globally unique.
- Deleting a locker cascades its `key` rows.

### `status`

Lookup table seeded with `success`, `warning`, `error`.

- Mirrors the Go constants in `db/status.go` (`AllStatuses`).
- `CreateKey`/`EditKey` validate the name with `validateStatus()` before looking
  up the row, so only those three values can be used through the app.

## Cardinality summary

| Relationship | Kind | FK / mechanism                  |
| ------------ | ---- | ------------------------------- |
| floor → door | 1:N  | `door.floor_id`                 |
| zone → door  | 1:N  | `door.zone_id`                  |
| floor ↔ zone | N:M  | `floor_zone(floor_id, zone_id)` |
| door → key   | 1:N  | `key.door_id`                   |
| locker → key | 1:N  | `key.locker_id`                 |
| status → key | 1:N  | `key.status_id`                 |

## How a floor/zone page aggregates things

- **Floor page** (`GetFloorsMetadata`): floor → its doors (with zone name),
  its zones (via `floor_zone`), and keys **of the doors on that floor**.
- **Zone page** (`GetZonesMetadata`): zone → its doors (with floor name),
  its floors (via `floor_zone`), and keys **of the doors in that zone**.
- Because zones can span floors, a zone's key list may include doors on several
  floors; a floor's zone list may include zones shared with other floors.

## Cascade behavior

`PRAGMA foreign_keys = ON` is enabled per connection in `db.New()`
(`db/database.go`), and the pool is limited to one connection, so cascades apply.

- Delete `floor` → removes its `floor_zone` rows, its `door` rows, and those keys.
- Delete `zone` → removes its `floor_zone` rows, its `door` rows, and those keys.
- Delete `door` / `locker` / `status` → removes related `key` rows.
- There are currently **no delete methods** exposed in Go — only the seed clears
  data (manually, child-first).

## Gotchas to remember

1. **The database is wiped and reseeded on every app start.**
   `App.startup` (`app.go`) calls `database.Seed()`, and `Seed()`
   (`db/seed.go`) starts by `DELETE`-ing every table. Any edits you make are lost
   on restart. If persistence becomes a goal, guard/remove that `Seed()` call.
2. **No migration versioning.** `migrate()` only runs
   `CREATE TABLE IF NOT EXISTS`; adding a column to the schema will _not_ alter
   an existing DB file. You'd need a real migration or delete the DB file.
3. **The `door.(floor_id, zone_id) ∈ floor_zone` rule is app-level only.**
   Raw SQL could violate it; queries like `GetDoorsForFloor` that derive zones
   from `floor_zone` would then disagree with `door.zone_id`.
4. **`key.name` is intentionally not unique** — multiple rows per door are
   normal (different lockers/statuses). Don't add a unique constraint.
5. **Counts are row counts, not copy counts.** `GetNumberOfKeys` and
   `GetKeysSummary` count `key` rows; use `SUM(quantity)` for physical copies.
6. **`CreateKey` quirks** (`db/create.go`): a missing locker returns `(0, nil)`
   instead of the error, and `key.description` is always inserted as `NULL`
   (the function doesn't accept a description even though the column exists).
7. **DB location**: `os.UserConfigDir()/portaChaves/portachaves.db`, e.g.
   `~/.config/portaChaves/portachaves.db` on Linux.

## Where to look

| File                                         | Responsibility                                                |
| -------------------------------------------- | ------------------------------------------------------------- |
| `db/database.go`                             | connection, `PRAGMA foreign_keys`, schema, result structs     |
| `db/create.go`                               | `CreateFloor/Zone/Door/Key/Locker`                            |
| `db/edit.go`                                 | `EditFloor/Zone/Door/Key/Locker` (zone↔floor reassignment)    |
| `db/validation.go`                           | ID/status/name validation, `ensureFloorZone`, orphaning guard |
| `db/floors.go`, `db/zones.go`                | metadata aggregation for floor/zone pages                     |
| `db/doors.go`, `db/keys.go`, `db/lockers.go` | page queries                                                  |
| `db/stats.go`                                | dashboard counters and key status summary                     |
| `db/seed.go`                                 | demo data and destructive reseed                              |
| `db/status.go`                               | status constants/enums                                        |
| `app.go`                                     | methods exposed to the frontend                               |

Handy inspection command:

```bash
sqlite3 ~/.config/portaChaves/portachaves.db \
  ".tables" \
  ".schema" \
  "PRAGMA foreign_key_list('key');"
```
