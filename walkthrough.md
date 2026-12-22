# Security Summary

**Reviewed Files**: 9 (`server.ts`, `src/App.tsx`, `src/components/SphereStage.tsx`, `src/components/SchoolPanels.tsx`, `src/data/schoolData.ts`, `index.html`, `package.json`, `.gitignore`, `.env.example`)
**Issues Resolved**: 4

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Missing AI Rate Limits & Cost Controls | `server.ts` | 37 | `POST /api/ask` allowed unlimited unthrottled requests to the Gemini API without an upstream timeout or output token limit, and did not read the trusted proxy IP. | High | Fixed | Enabled `trust proxy`, added a per-IP sliding window limit (15 requests / 5 min) and global hourly cap (180 requests / hr), added a 20s timeout, and capped output tokens at 900. |
| Oversized JSON Body & Verbose Parse Errors | `server.ts` | 13 | `express.json()` accepted up to `1mb` payloads for a 500-character query and relied on default Express error HTML on malformed JSON. | Medium | Fixed | Reduced body limit to `16kb`, stripped control characters from queries, disabled `x-powered-by`, and added a JSON syntax error handler returning a clean 400 message. |
| Unvalidated External Citation URLs | `server.ts` / `src/components/SchoolPanels.tsx` | 89 / 592 | Grounded citation links returned from upstream search annotations were forwarded and rendered in `<a href>` without checking that the link used `http:` or `https:`. | Medium | Fixed | Added `toSafeHttpUrl` on the server and `safeHttpUrl` in the React component to permit only `http:` and `https:` protocols before rendering links. |
| Missing Baseline HTTP Security Headers | `server.ts` | 16 | Static and API responses did not explicitly include `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy`. | Low | Fixed | Added middleware setting `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy` (camera/geolocation off, microphone scoped to `self` for Voice Navigation). |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.gitignore`, `.env.example` | `GEMINI_API_KEY` is read exclusively from server-side `process.env` and never bundled into Vite client code (`VITE_*`). `.gitignore` excludes `.env*` while keeping `.env.example` free of real keys. |
| Dependencies & Supply Chain | `package.json`, `bun.lock` | `bun audit` checked all 258 installed packages and reported 0 known vulnerabilities. |
| Cross-Site Scripting (XSS) | `src/App.tsx`, `src/components/SphereStage.tsx`, `src/components/SchoolPanels.tsx` | All React views use standard JSX text bindings with zero `dangerouslySetInnerHTML`, `innerHTML`, or `eval` in application source code. |
| Privacy & PII Protection | `src/data/schoolData.ts`, `server.ts` | Teacher mobile numbers and Aadhaar digits from the UDISE+ sheet are omitted from the directory UI, API context, and client state. |
| External Links | `src/components/SchoolPanels.tsx` | Every external link (`target="_blank"`) uses `rel="noopener noreferrer"`. |

## PoC Verification

### 1. Unthrottled AI Endpoint Quota Exhaustion
#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing API Rate Limiting & Request Caps |
| Impact | High |
| Affected File | `server.ts:36-70,130-141` |
| Test Scenario | Sending 16 rapid `POST /api/ask` requests from the same client IP within 5 minutes, or sending a 100 KB JSON payload. |

#### How It Was Fixed
Configured `app.set('trust proxy', 1)` so Express derives `req.ip` from the platform proxy rather than spoofable headers, added `checkRateLimit(clientIp)` enforcing 15 requests per 5 minutes per IP and 180 requests per hour globally, and tightened `express.json({ limit: '16kb' })`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | A 100 KB JSON request hits `express.json({ limit: '16kb' })` at `server.ts:24`. | Rejected with HTTP `413` before reaching `/api/ask`. |
| 2 | A valid JSON request enters `POST /api/ask` and passes input validation (`server.ts:112-127`). | Request reaches `checkRateLimit(clientIp)` at `server.ts:130`. |
| 3 | On the 16th request within 5 minutes, `recent.length >= MAX_REQUESTS_PER_IP` (`server.ts:47`) returns `false`. | Server immediately returns HTTP `429` without calling the Gemini API. |

#### Conclusion
**Fix Verified** - Rapid bursts or oversized payloads are blocked before any external Gemini API call is triggered.

### 2. Unsafe Link Scheme in Search Citations
#### Summary
| Field | Value |
|---|---|
| Issue Type | Unvalidated Dynamic Anchor URL (`javascript:` / `data:`) |
| Impact | Medium |
| Affected File | `server.ts:72-81` and `src/components/SchoolPanels.tsx:27-34,592-606` |
| Test Scenario | Upstream search citation returning `url: "javascript:alert(1)"`. |

#### How It Was Fixed
Both `toSafeHttpUrl` on the Express server and `safeHttpUrl` in `SchoolPanels.tsx` parse candidate URLs with `new URL()` and reject any protocol other than `http:` or `https:`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Upstream annotation `{ type: "url_citation", url: "javascript:alert(1)" }` is checked at `server.ts:173`. | `toSafeHttpUrl` sees `parsed.protocol === "javascript:"` and returns `null`. |
| 2 | The citation is excluded from `sourcesMap` in the JSON response. | Malicious scheme never reaches the browser. |
| 3 | Even if passed directly to `SchoolPanels.tsx:594`, `safeHttpUrl` returns `null` and omits the `<a>` element. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Non-HTTP(S) citation URLs are blocked at both the server boundary and the UI rendering layer.
