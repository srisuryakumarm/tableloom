# TableLoom Architecture (Planned Design)

This document explains how TableLoom's subsystems fit together in plain English. Currently, only the **starter scaffold** (types, interfaces, health server, static shell, and synthetic fixture) is implemented.

---

## High-Level System Diagram

```mermaid
flowchart LR
    T1["Chrome Tab 1<br/>(Grid / Kanban / Calendar)"]
    T2["Chrome Tab 2<br/>(Offline Toggle + Local Queue)"]
    SRV["@tableloom/server<br/>(Node 22 HTTP + Sync Endpoint)"]
    SYNC["SyncEngine<br/>(Lamport Clock + Field LWW)"]
    CMD["Command & UndoManager<br/>(Forward + Inverse Ops)"]
    DAG["FormulaEngine<br/>(Lexer -> AST -> DAG -> Rollups)"]
    QRY["QueryEngine<br/>(Filter / Sort / Group / Index)"]
    WAL["StorageEngine<br/>(Append-Only WAL + Snapshots)"]
    DISK[("Local Disk<br/>.wal + .snapshot")]

    T1 <-->|Ops / State| SRV
    T2 <-->|Reconnect Sync| SRV
    SRV --> SYNC
    SYNC --> CMD
    CMD --> WAL
    WAL --> DISK
    CMD --> DAG
    DAG --> QRY
    QRY --> SRV
```

---

## The Six Core Subsystems (Plain English)

1. **`StorageEngine` (Append-Only WAL & Snapshots)**
   - Every change (adding a column, editing a cell, deleting a row) is written as an immutable operation record with a CRC checksum before acknowledging it.
   - Periodic snapshots compact history so restarts stay fast even after tens of thousands of edits.
   - On crash (`SIGKILL`), reloading the latest snapshot + replaying valid WAL records recovers the exact last acknowledged state.

2. **Dynamic Schema & Relational Links**
   - Users define tables (`Projects`, `Tasks`, `Team Members`) and alter columns live (`text`, `number`, `boolean`, `date`, `select`, `link`, `lookup`, `rollup`, `formula`).
   - Bidirectional `link` columns enforce referential integrity cleanly (deleting or unlinking a row cleans reverse links).
   - Type conversions report non-destructive coercion errors instead of silently losing cell values.

3. **`FormulaEngine` (Safe AST + Dependency DAG)**
   - Expressions like `IF({Logged Hours} > {Budget Hours}, "Over", "On Track")` are parsed into a typed AST — **never executed with JavaScript `eval()`**.
   - A directed acyclic graph (DAG) tracks which cells depend on which columns, rollups, and lookups.
   - Updating one task's `Hours` recomputes *only* the affected parent rollup and downstream formulas in topological order.
   - Cycles (`A -> B -> A`) return clear `CIRCULAR_REFERENCE` diagnostics instead of hanging.

4. **`QueryEngine` & Virtualized Views**
   - Evaluates multi-condition filters, multi-column sorts, grouping, and full-text search over 100,000+ rows using lightweight column indexes.
   - The browser Grid view uses virtual scrolling (rendering only visible rows) so scrolling stays responsive.
   - Grid, Kanban, and Calendar views all read from the exact same table state.

5. **`UndoManager` (Cell + Schema Undo/Redo)**
   - Every mutation emits a paired `(forward, inverse)` operation.
   - Deleting a column and pressing Undo restores both the column schema and every cell value it held.

6. **`SyncEngine` (Offline-First CRDT / Field-Level LWW)**
   - Each tab maintains a local operation queue and a Lamport logical clock.
   - Disconnecting one tab, editing different fields of the same row in both tabs, and reconnecting merges both edits deterministically with zero lost text.

---

## Starter Scaffold Flow (Implemented Now)

- `packages/core`: TypeScript domain types (`WorkspaceDocument`, `TableSchema`, `ColumnDefinition`, `RowRecord`, `SyncOperation`, `StateSnapshot`) and planned interfaces.
- `packages/server`: Zero-dependency Node.js 22 HTTP server bound to `127.0.0.1:4100` exposing `GET /api/health` and `GET /api/fixtures/sample`, plus static serving of `packages/web/dist`.
- `packages/web`: Zero-dependency offline HTML/CSS/TS preview shell rendering the synthetic `Team Task Tracker` fixture.
- `tests/smoke.test.ts`: `node:test` verification for fixture integrity and HTTP endpoints.
