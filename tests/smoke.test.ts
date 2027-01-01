import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import type { AddressInfo } from 'node:net';
import { join, resolve } from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import { isWorkspaceDocument, type WorkspaceDocument } from '@tableloom/core';
import { createTableLoomServer } from '@tableloom/server';

const REPO_ROOT = resolve(fileURLToPath(import.meta.url), '../../..');
const FIXTURE_PATH = join(REPO_ROOT, 'fixtures', 'sample-workspace.json');

describe('TableLoom starter scaffold', () => {
  it('validates the synthetic sample workspace fixture', async () => {
    const raw = await readFile(FIXTURE_PATH, 'utf8');
    const parsed: unknown = JSON.parse(raw);

    assert.equal(isWorkspaceDocument(parsed), true);
    const doc = parsed as WorkspaceDocument;
    assert.equal(doc.tables.length, 3);

    const tableIds = new Set(doc.tables.map(t => t.id));
    for (const table of doc.tables) {
      assert.ok(table.columns.some(c => c.id === table.primaryColumnId));
      for (const col of table.columns) {
        if (col.link) {
          assert.ok(tableIds.has(col.link.targetTableId), `Unknown link target ${col.link.targetTableId}`);
        }
      }
    }
  });

  it('serves /api/health, /api/fixtures/sample, and web shell', async () => {
    const server = createTableLoomServer();
    await new Promise<void>(resolveListen => server.listen(0, '127.0.0.1', resolveListen));

    try {
      const address = server.address() as AddressInfo;
      const baseUrl = `http://127.0.0.1:${address.port}`;

      const healthRes = await fetch(`${baseUrl}/api/health`);
      assert.equal(healthRes.status, 200);
      const healthBody = (await healthRes.json()) as { status: string; service: string; stage: string };
      assert.equal(healthBody.status, 'ok');
      assert.equal(healthBody.service, 'tableloom-server');
      assert.equal(healthBody.stage, 'starter-scaffold');

      const fixtureRes = await fetch(`${baseUrl}/api/fixtures/sample`);
      assert.equal(fixtureRes.status, 200);
      const fixtureBody: unknown = await fixtureRes.json();
      assert.equal(isWorkspaceDocument(fixtureBody), true);

      const htmlRes = await fetch(`${baseUrl}/`);
      assert.equal(htmlRes.status, 200);
      const html = await htmlRes.text();
      assert.match(html, /TableLoom/);

      const missingRes = await fetch(`${baseUrl}/api/does-not-exist`);
      assert.equal(missingRes.status, 404);
    } finally {
      await new Promise<void>((resolveClose, rejectClose) =>
        server.close(err => (err ? rejectClose(err) : resolveClose()))
      );
    }
  });
});
