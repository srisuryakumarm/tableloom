# Invariants & Acceptance Benchmarks ("Done When" Bars)

Every milestone in TableLoom is checked against objective, automated bars that run completely offline on the target Linux desktop (4 CPU cores, 16 GB RAM, no GPU, no Docker).

---

## 1. Storage & Crash Recovery
- **Zero lost acknowledged writes:** Killing the process with `SIGKILL` mid-write across **500 randomized crash tests** never corrupts committed state; reopening latest snapshot + WAL yields the exact state checksum of all acknowledged operations.
- **Torn-tail safety:** Truncated or CRC-invalid trailing WAL frames are cleanly detected and ignored without failing recovery.
- **Snapshot parity:** Compacting 50,000 operations into a snapshot and reloading matches full WAL replay byte-for-byte.

## 2. Dynamic Schema & Referential Integrity
- **Zero orphaned links:** Across 5,000 randomized insert/link/unlink/delete operations, every reverse link matches its forward link symmetrically.
- **Non-destructive type coercion:** Changing column types previews/reports unparseable cells cleanly without silently erasing existing data.

## 3. Formula Parser, Rollups & Dependency DAG
- **Zero `eval()` usage:** Formulas execute strictly through the custom tokenizer -> AST -> typed evaluator.
- **Oracle parity:** Across **500 generated multi-table formula & rollup graphs**, every computed cell matches an independent brute-force recomputation oracle with zero stale cells.
- **Cycle detection:** 100% of direct (`A -> A`) and indirect (`A -> B -> C -> A`) cycles across formulas, lookups, and rollups are caught with `CIRCULAR_REFERENCE` diagnostics before evaluation.

## 4. Query Performance & Virtualization
- **100,000-row benchmark:** Compound filter + multi-column sort + search queries complete in **< 100 ms** on 4 CPU cores / 16 GB RAM.
- **Scroll budget:** Grid viewport keeps DOM row count bounded (virtual window) so scrolling 100,000 rows stays smooth in Chrome.

## 5. Undo / Redo Correctness
- **Round-trip identity:** Applying 1,000 mixed cell and schema edits, undoing all of them, and redoing all of them restores the exact pre-undo and initial state checksums.

## 6. Offline-First Multi-Tab Sync Convergence
- **Eventual convergence:** **5 concurrent Playwright browser tabs** (or simulated clients) executing **5,000 random online/offline edits**, duplicate deliveries, and out-of-order packets converge to the **exact same state checksum** with zero lost distinct-field edits.
- **Idempotency:** Replaying any already-applied `opId` is a strict no-op.

## 7. Data Import / Export & E2E Reliability
- **CSV / JSON round-trip:** Valid typed tables export and re-import losslessly with schema inference diagnostics for malformed rows.
- **Playwright E2E suite:** Covers table creation, linking, formula cycle error display, Kanban drag-to-update, undo/redo after column delete, and two-tab offline merge with zero console or page errors.
