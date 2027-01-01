# Offline Linux Desktop Compatibility & Scope

TableLoom is designed specifically for the offline Linux evaluation desktop:

- **CPU / RAM / Disk:** 4 CPU cores, 16 GB RAM, 200+ GB free disk
- **Runtime:** Node.js 22+ (`npm`)
- **Browser verification:** Bundled Chrome + Playwright
- **Dependencies:** Starter scaffold has **zero runtime npm dependencies** and only `typescript` + `@types/node` as devDependencies. Zero native C++ addons.

## What Works Offline
- All TypeScript compilation, builds, and unit tests (`node --test`).
- Local HTTP server bound strictly to `127.0.0.1` (default port `4100`).
- Persistence via TableLoom's own file-backed WAL and snapshot store (works identically in standard and coding workspaces without starting PostgreSQL or MariaDB).
- Full browser UI with zero external CDNs, remote fonts, or remote images.

## What Does *Not* Work Within Desktop Limits (And How TableLoom Handles It)
- **No internet / cloud sync / external accounts:** Multi-user collaboration is simulated locally across multiple browser tabs and local clients.
- **No Docker / container runtime / live external databases:** Zero Docker dependency; storage runs directly on local files.
- **No NuGet / Go modules / apt-get:** Built purely on Node.js 22 + TypeScript.
- **No GPU / sound:** Pure 2D DOM/CSS UI with tests and deterministic checksums.
- **Package mirror limitations:** Minimal dependency footprint avoids unusual or bleeding-edge packages.

## Out-of-Scope Confirmation
- **No AI/ML:** All formulas, rollups, indexing, and sync rules are deterministic code.
- **No security or offensive cyber work:** No auth hardening, encryption research, vulnerability scanning, or exploit tooling.
- **No real personal, financial, or employer data:** All fixtures and generated load use synthetic placeholders.
