# Threat model: TrustNexus Technologies Corporate Web Server & Site
<!-- threat-model-format: 1 -->

## System
TrustNexus Technologies (`trustnexus.in`) is a static multi-page corporate website (HTML5, CSS3, vanilla JavaScript) served by a zero-dependency Node.js HTTP static server (`server.js`).
The repository ships 16 static HTML pages, shared stylesheets/scripts under `assets/`, and `server.js` (with `package.json` / `package-lock.json` containing `@21st-dev/cli` as a `devDependency` only).
No database, user authentication, session store, or server-side form-processing backend ships in this repository; contact inquiries open a client-side `mailto:` draft.
Deployment is assumed to be an internet-facing static host or Node.js origin behind a TLS-terminating reverse proxy/CDN `(assumed)`.

## Principals
- P1 Anonymous internet visitor: Any unauthenticated remote HTTP client or browser user. Controls: HTTP request method, URL path, query string, request headers (`If-None-Match`), and local form/UI inputs. Trusted for: nothing.
- P2 Third-party browser content / external CDN: External font/icon origins if loaded by pages `(assumed)`. Controls: subresource responses if referenced without SRI. Trusted for: nothing beyond static font/asset delivery.
- P3 Repository maintainer / operator: Developer or CI pipeline with write access to the repository and host environment (`PORT`, process execution). Controls: source files, `server.js`, `.mcp.example.json`, and `devDependencies`. Trusted for: code and deployment configuration.

## Assets
- A1 Host filesystem confidentiality: Arbitrary files outside `ROOT_DIR` on the server host must not be readable via HTTP path traversal.
- A2 Server availability & protocol integrity: `server.js` must serve valid static routes reliably without crashing on malformed URIs or file-stream errors.
- A3 Visitor browser integrity & brand trust: Visitors must not be exposed to reflected/DOM XSS, clickjacking, MIME-sniffing, or tampered contact workflows.
- A4 Developer / MCP credentials: No live API keys or secrets committed in repository configuration files (e.g., `.mcp.example.json`).

## Wanted
- W1 Directory traversal or arbitrary file read outside `ROOT_DIR` via crafted HTTP paths, encoded `..`, or null bytes. Where: S1. Why: Protects host filesystem confidentiality (A1) `(assumed)`.
- W2 Cross-site scripting (DOM XSS) or unsafe `innerHTML` injection from URL parameters, `window.location`, or user-controlled form values. Where: S2. Why: Protects visitor browser integrity (A3) `(assumed)`.
- W3 Unhandled exceptions or resource leaks in `server.js` triggered by malformed HTTP requests, unsupported methods, or stream errors. Where: S1. Why: Protects server availability (A2) `(assumed)`.
- W4 Committed secrets, API keys, or sensitive local configuration exposed in tracked files. Where: S3. Why: Protects developer/service credentials (A4) `(assumed)`.

## Not wanted
<!-- Empty for initial draft: owners should add closed/accepted-risk classes (e.g., client-side mailto spam, static asset enumeration) after review. -->

## Validation
- V1 Every finding must name the principal, the untrusted input or file path, the missing or bypassed control, and the concrete boundary violation `(assumed)`.
- V2 Server routing and security-header checks can be verified locally against `node server.js` using isolated loopback HTTP requests (`GET`/`HEAD`/`POST`, traversal paths, `404` handling) `(assumed)`.

## Surfaces
### S1 Static HTTP Server (`server.js`)
- paths: `server.js`
- reached by: P1
- input: HTTP method, raw request URL (`req.url`), `If-None-Match` header.
- invariants:
  - I1 Only `GET` and `HEAD` HTTP methods are served; all other methods receive `405 Method Not Allowed`. Enforced: `server.js` `http.createServer` handler.
  - I2 Malformed percent-encoded URIs are caught and rejected with `400 Bad Request`. Enforced: `server.js` `decodeURIComponent` try/catch.
  - I3 Requests containing `..`, `\0`, or resolving outside `ROOT_DIR` are rejected with `403 Forbidden` via canonical `path.relative` bounds checking. Enforced: `server.js` `isInsideRoot` and `resolveStaticFile`.
  - I4 All HTTP responses include `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`. Enforced: `server.js` `SECURITY_HEADERS`.
- sinks: `fs.createReadStream`, `fsp.stat`, `res.writeHead`, `res.end`.

### S2 Client-Side UI, Navigation & Contact Forms
- paths: `index.html`, `contact/*.html`, `overview/*.html`, `leadership/*.html`, `why-us/*.html`, `oem-categories/*.html`, `track-record/*.html`, `privacy/*.html`, `terms/*.html`, `engineering-governance/*.html`, `solutions/*.html`, `solutions/*/*.html`, `assets/js/*.js`
- reached by: P1, P2
- input: Form fields (`name`, `email`, `phone`, `service`, `message`), DOM events, `window.location.pathname`.
- invariants:
  - I5 Contact inquiry form validates required fields with `reportValidity()` and encodes parameters with `encodeURIComponent` before constructing `mailto:` URLs. Enforced: `assets/js/main.js` `contactInquiryForm` submit listener.
  - I6 Interactive UI panels (layer inspector, FAQ accordions, AMC loop) read from static in-memory data structures rather than remote/URL-sourced HTML. Enforced: `assets/js/interactive.js`, `assets/js/main.js`.
- sinks: `element.innerHTML`, `mailto:` anchor navigation, `navigator.clipboard.writeText`.

### S3 Repository Configuration & Tooling
- paths: `package.json`, `package-lock.json`, `.mcp.example.json`, `robots.txt`, `sitemap.xml`
- reached by: P3
- input: Package dependency versions, MCP example headers, crawler directives.
- invariants:
  - I7 `.mcp.example.json` contains placeholder tokens only and no live API keys. Enforced: `.mcp.example.json`.
  - I8 `server.js` runtime uses zero third-party npm packages (`@21st-dev/cli` is `devDependencies`-only). Enforced: `package.json`, `server.js`.
- sinks: Developer/CI environments running `npm install` or `21st` CLI.

## Global invariants
- G1 Static-only serving model: No user credentials, session cookies, or persistent server-side state are stored or processed at runtime. Enforced: `server.js`, `assets/js/main.js`.
