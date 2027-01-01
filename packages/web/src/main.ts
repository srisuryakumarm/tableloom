interface HealthResponse {
  status: string;
  stage: string;
  node: string;
}

interface ColumnDef {
  id: string;
  name: string;
  type: string;
  formula?: { expression: string };
}

interface RowDef {
  id: string;
  cells: Record<string, string | number | boolean | string[] | null>;
}

interface TableDef {
  id: string;
  name: string;
  columns: ColumnDef[];
  rows: RowDef[];
}

interface FixtureResponse {
  name: string;
  description: string;
  tables: TableDef[];
}

function formatCell(value: string | number | boolean | string[] | null | undefined, col: ColumnDef): string {
  if (col.type === 'formula' || col.type === 'rollup' || col.type === 'lookup') {
    return `(computed: ${col.type})`;
  }
  if (value === null || value === undefined) {
    return '—';
  }
  if (Array.isArray(value)) {
    return value.join(', ');
  }
  return String(value);
}

async function init(): Promise<void> {
  const pill = document.getElementById('health-pill');
  const wsName = document.getElementById('workspace-name');
  const wsDesc = document.getElementById('workspace-desc');
  const root = document.getElementById('tables-root');

  try {
    const healthRes = await fetch('/api/health');
    if (!healthRes.ok) {
      throw new Error(`HTTP ${healthRes.status}`);
    }
    const health = (await healthRes.json()) as HealthResponse;
    if (pill) {
      pill.textContent = `Server ${health.status} (${health.node})`;
      pill.className = 'pill pill-ok';
    }
  } catch {
    if (pill) {
      pill.textContent = 'Server unreachable';
      pill.className = 'pill pill-err';
    }
  }

  try {
    const fixtureRes = await fetch('/api/fixtures/sample');
    if (!fixtureRes.ok) {
      throw new Error(`HTTP ${fixtureRes.status}`);
    }
    const fixture = (await fixtureRes.json()) as FixtureResponse;
    if (wsName) {
      wsName.textContent = fixture.name;
    }
    if (wsDesc) {
      wsDesc.textContent = fixture.description;
    }
    if (!root) {
      return;
    }
    root.replaceChildren();

    for (const table of fixture.tables) {
      const card = document.createElement('div');
      card.className = 'table-card';

      const header = document.createElement('div');
      header.className = 'table-card-header';
      const title = document.createElement('span');
      title.textContent = table.name;
      const meta = document.createElement('span');
      meta.className = 'chip';
      meta.textContent = `${table.columns.length} cols · ${table.rows.length} rows`;
      header.append(title, meta);

      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      const el = document.createElement('table');
      const thead = document.createElement('thead');
      const headRow = document.createElement('tr');

      for (const col of table.columns) {
        const th = document.createElement('th');
        th.append(document.createTextNode(col.name));
        const badge = document.createElement('span');
        badge.className = 'type-badge';
        badge.textContent = col.type;
        th.append(badge);
        headRow.append(th);
      }
      thead.append(headRow);

      const tbody = document.createElement('tbody');
      for (const row of table.rows) {
        const tr = document.createElement('tr');
        for (const col of table.columns) {
          const td = document.createElement('td');
          td.textContent = formatCell(row.cells[col.id], col);
          tr.append(td);
        }
        tbody.append(tr);
      }

      el.append(thead, tbody);
      wrap.append(el);
      card.append(header, wrap);
      root.append(card);
    }
  } catch (error) {
    if (wsDesc) {
      wsDesc.textContent = `Could not load sample fixture: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
}

void init();
