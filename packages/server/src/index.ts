import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isWorkspaceDocument, type WorkspaceDocument } from '@tableloom/core';

const DEFAULT_HOST = '127.0.0.1';
const DEFAULT_PORT = 4100;

const MODULE_DIR = resolve(fileURLToPath(import.meta.url), '..');
const REPO_ROOT = resolve(MODULE_DIR, '../../..');
const DEFAULT_FIXTURE_PATH = join(REPO_ROOT, 'fixtures', 'sample-workspace.json');
const DEFAULT_WEB_DIST_DIR = join(REPO_ROOT, 'packages', 'web', 'dist');

const MIME_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml'
};

export interface ServerOptions {
  fixturePath?: string;
  webDistDir?: string;
}

function sendJson(res: ServerResponse, statusCode: number, body: unknown): void {
  const payload = JSON.stringify(body, null, 2);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(payload);
}

async function loadFixture(fixturePath: string): Promise<WorkspaceDocument> {
  const raw = await readFile(fixturePath, 'utf8');
  const parsed: unknown = JSON.parse(raw);
  if (!isWorkspaceDocument(parsed)) {
    throw new Error(`Invalid WorkspaceDocument fixture at ${fixturePath}`);
  }
  return parsed;
}

async function serveStaticFile(
  reqPath: string,
  webDistDir: string,
  res: ServerResponse
): Promise<boolean> {
  const relativePath = reqPath === '/' ? 'index.html' : reqPath.replace(/^\/+/, '');
  const resolvedRoot = resolve(webDistDir);
  const candidate = resolve(resolvedRoot, relativePath);

  if (candidate !== resolvedRoot && !candidate.startsWith(`${resolvedRoot}/`)) {
    sendJson(res, 400, { error: 'Invalid path' });
    return true;
  }

  try {
    const content = await readFile(candidate);
    const mime = MIME_TYPES[extname(candidate)] ?? 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': mime,
      'X-Content-Type-Options': 'nosniff'
    });
    res.end(content);
    return true;
  } catch {
    return false;
  }
}

export function createTableLoomServer(options: ServerOptions = {}): Server {
  const fixturePath = options.fixturePath ?? DEFAULT_FIXTURE_PATH;
  const webDistDir = options.webDistDir ?? DEFAULT_WEB_DIST_DIR;

  return createServer((req: IncomingMessage, res: ServerResponse) => {
    void (async () => {
      const url = new URL(req.url ?? '/', `http://${DEFAULT_HOST}`);

      if (req.method === 'GET' && url.pathname === '/api/health') {
        sendJson(res, 200, {
          status: 'ok',
          service: 'tableloom-server',
          stage: 'starter-scaffold',
          node: process.version,
          timestamp: new Date().toISOString()
        });
        return;
      }

      if (req.method === 'GET' && url.pathname === '/api/fixtures/sample') {
        try {
          const workspace = await loadFixture(fixturePath);
          sendJson(res, 200, workspace);
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Failed to load fixture';
          sendJson(res, 500, { error: message });
        }
        return;
      }

      if (req.method === 'GET' && !url.pathname.startsWith('/api/')) {
        const served = await serveStaticFile(url.pathname, webDistDir, res);
        if (served) {
          return;
        }
        const fallback = await serveStaticFile('/index.html', webDistDir, res);
        if (fallback) {
          return;
        }
      }

      sendJson(res, 404, { error: 'Not found', path: url.pathname });
    })();
  });
}

function isMainModule(): boolean {
  const entry = process.argv[1];
  if (!entry) {
    return false;
  }
  return resolve(entry) === resolve(fileURLToPath(import.meta.url));
}

if (isMainModule()) {
  const port = Number(process.env['PORT'] ?? DEFAULT_PORT);
  const host = process.env['HOST'] ?? DEFAULT_HOST;
  const server = createTableLoomServer();

  server.listen(port, host, () => {
    console.log(`TableLoom starter server listening at http://${host}:${port}`);
    console.log('Starter scaffold only — engine milestones begin after project approval.');
  });
}
