import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';

const DIST_DIR = path.resolve(process.env.E2E_DIST_DIR || 'dist');
const PORT = Number(process.env.E2E_PORT || 4321);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.mp3': 'audio/mpeg',
  '.pdf': 'application/pdf',
  '.zip': 'application/zip',
  '.md': 'text/markdown; charset=utf-8',
};

function resolveFile(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0]);
  let candidate = path.join(DIST_DIR, clean === '/' ? 'index.html' : clean.replace(/^\/+/, ''));
  if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
    candidate = path.join(candidate, 'index.html');
  }
  if (!fs.existsSync(candidate) && !path.extname(candidate)) {
    const htmlCandidate = `${candidate}.html`;
    if (fs.existsSync(htmlCandidate)) candidate = htmlCandidate;
  }
  if (!candidate.startsWith(DIST_DIR)) return null;
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return { path: candidate, status: 200 };
  }
  const notFound = path.join(DIST_DIR, '404.html');
  if (fs.existsSync(notFound)) {
    return { path: notFound, status: 404 };
  }
  return null;
}

const server = http.createServer((req, res) => {
  const resolved = resolveFile(req.url || '/');
  if (!resolved) {
    res.writeHead(404);
    res.end('Not Found');
    return;
  }

  const ext = path.extname(resolved.path).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const stat = fs.statSync(resolved.path);
  const total = stat.size;

  const rangeHeader = req.headers.range;
  if (rangeHeader && resolved.status === 200) {
    const match = /bytes=(\d+)-(\d*)/.exec(rangeHeader);
    if (match) {
      const start = Number(match[1]);
      const end = match[2] ? Math.min(total - 1, Number(match[2])) : total - 1;
      if (start >= total || end < start) {
        res.writeHead(416, { 'Content-Range': `bytes */${total}` });
        res.end();
        return;
      }
      res.writeHead(206, {
        'Content-Type': contentType,
        'Content-Range': `bytes ${start}-${end}/${total}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': String(end - start + 1),
      });
      fs.createReadStream(resolved.path, { start, end }).pipe(res);
      return;
    }
  }

  res.writeHead(resolved.status, {
    'Content-Type': contentType,
    'Content-Length': String(total),
    'Accept-Ranges': 'bytes',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  fs.createReadStream(resolved.path).pipe(res);
});

server.listen(PORT, '127.0.0.1', () => {
  console.log(`Static E2E server listening at http://127.0.0.1:${PORT}`);
});

