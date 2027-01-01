# TableLoom — 22-Session Development Roadmap

Planned work is broken into **22 concrete milestones** (~3–4 hours each, **66–80+ total hours**). Work begins **only after** project approval.

| # | Milestone | Est. | Deliverable / Check |
| --- | --- | --- | --- |
| 1 | Workspace & schema mutation engine | 3h | Runtime `create/rename/delete` tables & columns with validation and safe type coercion |
| 2 | Append-only WAL & CRC framing | 4h | Durable JSONL/binary op log with CRC32 verification and replay reader |
| 3 | Snapshot compaction & rotation | 3h | Periodic state snapshots, WAL truncation, snapshot-vs-full-replay checksum parity |
| 4 | `SIGKILL` crash-recovery harness | 4h | 500 randomized mid-write kills proving zero lost acknowledged ops & torn-tail handling |
| 5 | Bidirectional links & integrity | 3h | 1:N and M:N links, reverse-link maintenance, delete/unlink cleanup, invariant checker |
| 6 | Safe formula lexer & parser (AST) | 4h | Tokenizer, recursive-descent parser, span-accurate `SYNTAX_ERROR` diagnostics (no `eval`) |
| 7 | Typed formula evaluator & built-ins | 3h | Arithmetic, comparisons, `IF`, `AND/OR`, string/date helpers, type checks, divide-by-zero |
| 8 | Dependency DAG & cycle detection | 4h | Topological sort, incremental dirty-node recomputation, direct & indirect cycle detection |
| 9 | Lookups, rollups & oracle tester | 4h | `sum/count/avg/min/max` rollups across links + 500-graph brute-force oracle suite |
| 10 | Query engine & column indexing | 4h | Compound filters, multi-column sorts, grouping, search, benchmarked `<100 ms` on 100k rows |
| 11 | CSV / JSON import & export | 3h | Streaming import with column-type inference, error report, lossless JSON export |
| 12 | Full cell + schema Undo/Redo | 4h | Paired forward/inverse ops including column delete/restore, 1,000-op round-trip tests |
| 13 | Lamport clock & field-level CRDT | 4h | Idempotent op deduplication, deterministic tie-breaking, checksum verifier |
| 14 | Sync protocol & offline op queue | 4h | HTTP/WebSocket delta sync, reconnect catch-up, out-of-order & duplicate delivery tests |
| 15 | Randomized sync fuzz harness | 3h | 5 simulated clients × 5,000 offline/online ops converging to identical state hash |
| 16 | Web UI: Schema editor & virtual grid | 4h | Create/edit columns inline, cell editors, virtualized scrolling over 100k rows |
| 17 | Web UI: Formula bar & error spans | 3h | Live formula editing, dependency highlights, inline cycle/syntax diagnostics |
| 18 | Web UI: Kanban & Calendar views | 4h | Shared-state drag-and-drop Kanban cards + month Calendar view driven by date columns |
| 19 | Web UI: Filter/sort/group builder | 3h | Interactive view definitions persisted per table with instant query refresh |
| 20 | Web UI: Offline toggle & sync inspector | 3h | Simulated offline switch, pending queue viewer, merge/conflict audit panel |
| 21 | Performance & memory profiling | 3h | 100k-row stress script, heap/latency report on 4 CPU / 16 GB RAM |
| 22 | Playwright E2E suite & polish | 3h | Multi-tab offline sync, Kanban updates, formula cycles, schema undo/redo, docs polish |

**Total estimate:** ~76 hours across 22 milestones.
