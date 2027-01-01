# TableLoom

**TableLoom** is a **local-first relational no-code database, formula graph engine, and collaborative multi-view workbench** designed to run completely offline on a single Linux machine (Node.js 22 + TypeScript + Chrome).

> **Project stage:** Pre-approval starter scaffold (`0.1.0`). Only domain types, planned engine interfaces, a zero-dependency Node.js server, a synthetic fixture, smoke tests, and design docs are included here. Core engine milestones begin **after** project approval.

---

## Why TableLoom?

Tools like Airtable or Notion Databases look simple from the UI, but underneath they combine several classic software-engineering problems in one cohesive product:

1. **Dynamic schema evolution** — adding, renaming, and retyping columns at runtime while existing rows survive intact.
2. **Relational links, lookups & rollups** — maintaining inverse references (`Projects ↔ Tasks`) and updating aggregates incrementally.
3. **Safe formula parsing & dependency DAG** — custom lexer/parser/AST evaluator (never `eval()`), topological recalculation, and circular-reference detection.
4. **Fast querying over 100k+ rows** — multi-condition filtering, sorting, grouping, search, and virtualized scrolling without freezing Chrome.
5. **Multi-view editing & full undo/redo** — Grid, Kanban, and Calendar views over one source of truth, reversing both cell and schema edits.
6. **Local-first offline sync (CRDT / LWW)** — editing the same row across disconnected browser tabs and merging both changes with zero lost data.

---

## Repository Structure

```text
tableloom/
├── LICENSE                         # MIT License
├── README.md
├── package.json                    # npm workspaces (zero runtime dependencies)
├── tsconfig.base.json              # Strict shared TypeScript configuration
├── .github/workflows/ci.yml        # Node 22 typecheck, build & test workflow
├── packages/
│   ├── core/                       # @tableloom/core — domain types & planned interfaces
│   ├── server/                     # @tableloom/server — Node 22 HTTP server scaffold
│   └── web/                        # @tableloom/web — offline-safe HTML/CSS/TS starter shell
├── fixtures/
│   └── sample-workspace.json       # 100% synthetic "Team Task Tracker" fixture
├── tests/
│   └── smoke.test.ts               # node:test verification tests
└── docs/
    ├── architecture.md             # Plain-English guide + Mermaid diagrams
    ├── invariants-and-benchmarks.md# Quantifiable "Done when" bars
    ├── roadmap.md                  # 22-session milestone plan (~66–80 hours)
    └── desktop-compatibility.md    # Offline Linux desktop constraints & exclusions
```

---

## Quick Start

Requires **Node.js 22+** (`>=22.0.0`). Zero external services, zero Docker, zero native addons, and zero runtime npm dependencies.

```bash
npm install
npm run typecheck
npm test
npm start
```

Open `http://127.0.0.1:4100` in Chrome to view the starter shell and sample synthetic workspace.

---

## Documentation

- [Architecture Overview & Diagrams](docs/architecture.md)
- [Invariants & Benchmarks ("Done When" Bars)](docs/invariants-and-benchmarks.md)
- [22-Session Development Roadmap](docs/roadmap.md)
- [Desktop Compatibility & Scope Boundaries](docs/desktop-compatibility.md)

---

## License

MIT License — see [LICENSE](LICENSE).
