/**
 * Core domain types for TableLoom.
 * Starter scaffold only — runtime storage, formula evaluation, indexing,
 * undo/redo, and sync engines will be built across Milestones 1–22 after approval.
 */

export type ColumnType =
  | 'text'
  | 'number'
  | 'boolean'
  | 'date'
  | 'select'
  | 'link'
  | 'lookup'
  | 'rollup'
  | 'formula';

export type RollupAggregation = 'sum' | 'count' | 'avg' | 'min' | 'max';

export type CellValue = string | number | boolean | readonly string[] | null;

export interface LinkConfig {
  readonly targetTableId: string;
  readonly allowMultiple: boolean;
  readonly reverseColumnId?: string;
}

export interface LookupConfig {
  readonly linkColumnId: string;
  readonly targetColumnId: string;
}

export interface RollupConfig {
  readonly linkColumnId: string;
  readonly targetColumnId: string;
  readonly aggregation: RollupAggregation;
}

export interface FormulaConfig {
  readonly expression: string;
}

export interface ColumnDefinition {
  readonly id: string;
  readonly name: string;
  readonly type: ColumnType;
  readonly options?: readonly string[];
  readonly link?: LinkConfig;
  readonly lookup?: LookupConfig;
  readonly rollup?: RollupConfig;
  readonly formula?: FormulaConfig;
}

export interface RowRecord {
  readonly id: string;
  readonly cells: Readonly<Record<string, CellValue>>;
  readonly updatedAtLamport: number;
}

export type ViewKind = 'grid' | 'kanban' | 'calendar';

export interface ViewFilter {
  readonly columnId: string;
  readonly operator: 'eq' | 'neq' | 'gt' | 'gte' | 'lt' | 'lte' | 'contains';
  readonly value: string | number | boolean;
}

export interface ViewSort {
  readonly columnId: string;
  readonly direction: 'asc' | 'desc';
}

export interface ViewDefinition {
  readonly id: string;
  readonly name: string;
  readonly kind: ViewKind;
  readonly groupByColumnId?: string;
  readonly dateColumnId?: string;
  readonly filters: readonly ViewFilter[];
  readonly sorts: readonly ViewSort[];
}

export interface TableSchema {
  readonly id: string;
  readonly name: string;
  readonly primaryColumnId: string;
  readonly columns: readonly ColumnDefinition[];
  readonly views: readonly ViewDefinition[];
  readonly rows: readonly RowRecord[];
}

export interface WorkspaceDocument {
  readonly schemaVersion: 1;
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly tables: readonly TableSchema[];
}

export type FormulaDiagnosticCode =
  | 'SYNTAX_ERROR'
  | 'UNKNOWN_COLUMN'
  | 'TYPE_MISMATCH'
  | 'CIRCULAR_REFERENCE'
  | 'DIVIDE_BY_ZERO';

export interface FormulaDiagnostic {
  readonly code: FormulaDiagnosticCode;
  readonly message: string;
  readonly startOffset?: number;
  readonly endOffset?: number;
}

export interface SyncOperation {
  readonly opId: string;
  readonly clientId: string;
  readonly lamport: number;
  readonly tableId: string;
  readonly kind: 'create_table' | 'alter_column' | 'upsert_cell' | 'delete_row';
  readonly payload: Readonly<Record<string, unknown>>;
}

export interface StateSnapshot {
  readonly snapshotId: string;
  readonly lastLamport: number;
  readonly stateChecksum: string;
  readonly workspace: WorkspaceDocument;
}

export function isWorkspaceDocument(value: unknown): value is WorkspaceDocument {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Partial<WorkspaceDocument>;
  return (
    candidate.schemaVersion === 1 &&
    typeof candidate.id === 'string' &&
    typeof candidate.name === 'string' &&
    Array.isArray(candidate.tables)
  );
}
