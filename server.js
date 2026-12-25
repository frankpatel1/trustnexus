/**
 * TrustNexus Technologies - Lightweight Static & Dev Server
 * Zero npm dependencies required. Uses Node.js native http, fs/promises, and path.
 *
 * Usage: npm run dev
 * Opens at: http://localhost:3001
 */

const http = require('http');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');

const PORT = Number(process.env.PORT) || 3001;
const ROOT_DIR = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.js': 'application/javascript; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.xml': 'application/xml; charset=UTF-8',
  '.txt': 'text/plain; charset=UTF-8',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm'
};

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()'
};

function isInsideRoot(targetPath) {
  const rel = path.relative(ROOT_DIR, targetPath);
  return rel === '' || (!rel.startsWith('..') && !path.isAbsolute(rel));
}

function getCacheControl(ext) {
  if (ext === '.html') return 'no-cache';
  if (ext === '.css' || ext === '.js') return 'public, max-age=3600';
  if (ext === '.png' || ext === '.jpg' || ext === '.jpeg' || ext === '.svg' || ext === '.webp' || ext === '.avif' || ext === '.woff2' || ext === '.ico') {
    return 'public, max-age=86400';
  }
  return 'no-cache';
}

async function resolveStaticFile(reqPath) {
  let normalized = reqPath;
  if (normalized.endsWith('/')) {
    normalized += 'index.html';
  }

  const candidate = path.resolve(ROOT_DIR, normalized.replace(/^[\/\\]+/, ''));
  if (!isInsideRoot(candidate)) {
    return { status: 403 };
  }

  const tryPaths = path.extname(candidate)
    ? [candidate]
    : [path.join(candidate, 'index.html'), `${candidate}.html`, candidate];

  for (const target of tryPaths) {
    if (!isInsideRoot(target)) continue;
    try {
      const stats = await fsp.stat(target);
      if (stats.isFile()) {
        return { status: 200, filePath: target, stats };
      }
    } catch {
      // Try next candidate
    }
  }

  return { status: 404 };
}

function send404(res) {
  res.writeHead(404, {
    'Content-Type': 'text/html; charset=UTF-8',
    ...SECURITY_HEADERS
  });
  res.end(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>404 Not Found | TrustNexus</title>
  <link rel="icon" type="image/svg+xml" href="/assets/images/favicon.svg">
  <link rel="stylesheet" href="/assets/css/main.css">
  <link rel="stylesheet" href="/assets/css/synnax-theme.css">
</head>
<body class="blueprint-bg not-found-page">
  <main class="blueprint-card corner-brackets not-found-card">
    <span class="tech-badge alert">ERROR 404 // NODE NOT FOUND</span>
    <h1 style="font-size:2rem;margin:12px 0;">Page Not Found</h1>
    <p>The requested facility path does not exist in the routing table.</p>
    <nav class="not-found-actions" aria-label="Page recovery links">
      <a href="/" class="btn btn-primary btn-sm">Return to Command Home</a>
      <a href="/solutions/" class="btn btn-outline-blue btn-sm">Explore Solutions</a>
      <a href="/contact/" class="btn btn-outline-blue btn-sm">Contact TrustNexus</a>
    </nav>
  </main>
</body>
</html>`);
}

const server = http.createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, {
      'Content-Type': 'text/plain; charset=UTF-8',
      'Allow': 'GET, HEAD',
      ...SECURITY_HEADERS
    });
    return res.end('405 Method Not Allowed');
  }

  let reqPath;
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400, { 'Content-Type': 'text/plain; charset=UTF-8', ...SECURITY_HEADERS });
    return res.end('400 Bad Request: Malformed URI');
  }

  if (reqPath.includes('..') || reqPath.includes('\0')) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=UTF-8', ...SECURITY_HEADERS });
    return res.end('403 Forbidden: Directory traversal not allowed');
  }

  const resolved = await resolveStaticFile(reqPath);
  if (resolved.status === 403) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=UTF-8', ...SECURITY_HEADERS });
    return res.end('403 Forbidden: Access Denied');
  }
  if (resolved.status === 404) {
    return send404(res);
  }

  const { filePath, stats } = resolved;
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const etag = `W/"${stats.size}-${Math.trunc(stats.mtimeMs)}"`;

  const headers = {
    'Content-Type': contentType,
    'Content-Length': stats.size,
    'Cache-Control': getCacheControl(ext),
    'ETag': etag,
    'Last-Modified': stats.mtime.toUTCString(),
    ...SECURITY_HEADERS
  };

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304, headers);
    return res.end();
  }

  res.writeHead(200, headers);
  if (req.method === 'HEAD') {
    return res.end();
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=UTF-8', ...SECURITY_HEADERS });
    }
    res.end('500 Internal Server Error');
  });
  stream.pipe(res);
});

server.listen(PORT, () => {
  console.log(`\n======================================================`);
  console.log(`  TrustNexus Technologies Corporate Web Server Live   `);
  console.log(`  Address: http://localhost:${PORT}/                    `);
  console.log(`======================================================\n`);
});
