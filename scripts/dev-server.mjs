#!/usr/bin/env node
/**
 * scripts/dev-server.mjs
 * 외부 패키지 없이 dist/ 정적 사이트를 로컬에서 미리보기하는 HTTP 서버
 */

import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 8788);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
};

async function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  const safePath = path.normalize(clean).replace(/^(\.\.[/\\])+/, '');
  let target = path.join(DIST_DIR, safePath);

  try {
    const stat = await fs.stat(target);
    if (stat.isDirectory()) {
      target = path.join(target, 'index.html');
    }
    await fs.access(target);
    return target;
  } catch {
    const withIndex = path.join(DIST_DIR, safePath, 'index.html');
    try {
      await fs.access(withIndex);
      return withIndex;
    } catch {
      return null;
    }
  }
}

const server = http.createServer(async (req, res) => {
  const filePath = await resolveFile(req.url || '/');
  if (!filePath) {
    try {
      const notFound = await fs.readFile(path.join(DIST_DIR, '404.html'));
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(notFound);
    } catch {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Not Found');
    }
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const content = await fs.readFile(filePath);
  res.writeHead(200, {
    'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    'Cache-Control': 'no-cache',
  });
  res.end(content);
});

server.listen(PORT, () => {
  console.log(`[dev] Gangwon CCTV 로컬 서버 실행 중: http://localhost:${PORT}`);
  console.log(`[dev] 영문 페이지: http://localhost:${PORT}/en/`);
});
