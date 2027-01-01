import type {
  CellValue,
  FormulaDiagnostic,
  RowRecord,
  StateSnapshot,
  SyncOperation,
  TableSchema,
  ViewFilter,
  ViewSort,
  WorkspaceDocument
} from './types.js';

/**
 * Planned engine contracts for TableLoom.
 * Implementations are intentionally deferred until after project approval.
 */

// Milestones 2–4 — Append-only operation log, CRC checksums, snapshots & crash recovery
export interface StorageEngine {
  appendOperation(operation: SyncOperation): Promise<void>;
  loadOperationsSince(lamport: number): Promise<readonly SyncOperation[]>;
  saveSnapshot(snapshot: StateSnapshot): Promise<void>;
  loadLatestSnapshot(): Promise<StateSnapshot | null>;
}

// Milestones 6–9 — Safe AST formula parser, dependency DAG, rollups & cycle detection (no eval)
export interface FormulaEngine {
  validateExpression(
    table: TableSchema,
    columnId: string,
    expression: string
  ): readonly FormulaDiagnostic[];
  recomputeAffected(
    workspace: WorkspaceDocument,
    changedTableId: string,
    changedRowIds: readonly string[]
  ): WorkspaceDocument;
}

// Milestones 10–11 — Fast filtering, sorting, grouping & indexed search over 100k+ rows
export interface QueryEngine {
  queryRows(
    table: TableSchema,
    filters: readonly ViewFilter[],
    sorts: readonly ViewSort[],
    search?: string
  ): readonly RowRecord[];
}

// Milestone 12 — Full undo/redo covering both cell edits and schema changes
export interface UndoManager {
  record(forward: SyncOperation, inverse: SyncOperation): void;
  undo(): SyncOperation | null;
  redo(): SyncOperation | null;
}

// Milestones 13–15 — Local-first offline queue & CRDT/LWW conflict-free convergence
export interface SyncEngine {
  applyRemote(operations: readonly SyncOperation[]): WorkspaceDocument;
  computeFieldValue(existing: CellValue, incoming: CellValue, incomingLamport: number): CellValue;
  computeChecksum(workspace: WorkspaceDocument): string;
}
