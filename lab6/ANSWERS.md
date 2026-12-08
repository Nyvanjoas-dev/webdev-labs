# Lab 6 — Authentication — Answers

**Yvan-joas Noutchogouin**

All statuses, headers and JSON bodies below were observed by running the real server and
the real React app (Microsoft Edge through Playwright, plus direct HTTP requests).

---

## Question 1

`a` and `b` are different hashes of the same password, yet `bcrypt.compare("senegal2026", a)`
returns `true`:

```text
$2b$12$wgFdA0./iBEUp/zg/Dk3V.qc2SQSYAvklFS51b.Q/0rOQ7c4gNYry
$2b$12$u11AAc5S7v7zD6ZgxWpaS.5IHVO6QynHvjRPYpJ7h4gTTEj/rgkZy
true
false
```

`compare` finds the salt **inside the hash string itself**. A bcrypt hash is not just the
digest: it stores the algorithm (`$2b$`), the cost (`12`), the 22-character salt, and the
31-character hash, separated by `$`. `compare` reads the cost and salt from `a`, hashes the
candidate password again with them, and compares the result. That is why two hashes of the
same password differ (different random salts) but both verify.

---

## Question 2

With `await` removed, the expression being tested is a **Promise**, and a Promise is
**truthy**. The condition is
`if (!user || typeof password !== "string" || !(await bcrypt.compare(...)))`; after removing
`await` it becomes `!bcrypt.compare(...)`, and `!Promise` is `false`. The `if` therefore
does **not** return `401`, and the login succeeds even with a wrong password. Observed
directly:

```text
value without await: Promise { <pending> }
truthy: true
!result: false
```

The test is not checking the result of the comparison any more; it is checking that a
Promise object exists, which is always true.

---

## Question 3

"Unknown email" and "wrong password" must return the **same** `401` response
(`INVALID_CREDENTIALS`, `"Invalid email or password."`) so that an attacker cannot use the
login form to discover which email addresses have accounts. A different answer for an
unknown email is a **user-enumeration** leak. Observed: both cases returned the identical
body.

---

## Question 4

Observed `Set-Cookie`:

```text
connect.sid=...; Path=/; Expires=Tue, 08 Dec 2026 04:20:34 GMT; HttpOnly; SameSite=Lax
```

Attributes: `Path=/`, `Expires` (one hour), `HttpOnly`, `SameSite=Lax` (and deliberately
**no** `Secure`, because this lab runs on `http://localhost`).

- **`HttpOnly`** stops JavaScript from reading the cookie, so a cross-site scripting (XSS)
  bug cannot steal the session id with `document.cookie`.
- **`SameSite=Lax`** stops other sites from sending the cookie on cross-site requests
  (forms, images, scripts), which blocks most **CSRF** (cross-site request forgery) attacks.
  It still allows a normal top-level navigation to the site.

---

## Question 5

After saving `server.js`, `--watch` restarts the server. The default `express-session`
store is **memory**: the session table and the in-memory `users`/`events` arrays are
recreated, so the old cookie's session id no longer exists. Calling `/me` with the old jar
returns **401** (observed) and the user must log in again.

In a real application, fix it with a **persistent session store** (a database table,
Redis, etc.) and persistent users, so a restart does not erase sessions or accounts.
Changing the source file should not log everyone out.

---

## Question 6

`ownerId` comes from the **session**, not from the request body:
`ownerId: req.user.id`, where `req.user` is the user found by `requireAuth` from
`req.session.userId`.

It must never come from `req.body` because the client controls the body: anyone could send
`"ownerId":"u1"` and make an event look like the admin's. The line that makes Fatou's
trick fail is `ownerId: req.user.id` — the body's `ownerId` is ignored. Observed: Fatou
sent `{"ownerId":"u1"}` and the server answered `201` with `"ownerId":"u2"` (Fatou's id).

---

## Question 7

The order is **`requireAuth` first, then `requireRole("admin")`**:

```js
app.get("/api/admin/users", requireAuth, requireRole("admin"), ...)
```

`requireAuth` loads the user from the session and sets `req.user`. `requireRole` then reads
`req.user.role`. If they are swapped, `requireRole` runs first and `req.user` is
`undefined`, so `req.user.role` throws a `TypeError` and Express answers `500` (or, if
guarded, it cannot decide the role at all). The role check is meaningless without the
authentication that provides the user.

---

## Question 8

`requireRole("admin")` alone cannot protect `DELETE` because deleting is not an
admin-only operation: a **student may delete their own event**. The rule is
"owner **or** admin", which needs two different checks:

- `requireAuth` proves **who** is calling;
- the route compares `event.ownerId` with `req.user.id` to decide **ownership**;
- `req.user.role === "admin"` is the bypass for admins.

A role check only says "this user is a student/admin"; it says nothing about which event
the user is trying to delete. Without the ownership comparison, any student could delete
anyone's event.

---

## Question 9

The browser refuses `credentials: true` together with `Access-Control-Allow-Origin: *`
because credentials (cookies, HTTP auth) are **user-specific secrets**. A wildcard origin
means "any website may read the answer"; combined with credentials, any malicious site
could make authenticated requests with the user's cookies and read the private response.
The CORS specification forbids that combination. The server must name the **exact**
trusted origin (`http://localhost:5173`) when credentials are allowed.

---

## Question 10

Parts A–D needed none of the CORS settings because the browser only ever talked to
**one origin**: `http://localhost:5173`. The page and `/api/...` are the **same origin**, so:

- no `Access-Control-Allow-Origin` header is needed (CORS does not apply);
- cookies are sent by default on same-origin `fetch` (`credentials` defaults to
  `same-origin`);
- the Vite proxy forwards the request (and the `Cookie` header) to Express on port 3000,
  and forwards `Set-Cookie` back.

Without the proxy, port 3000 is a **different origin**, so all three pieces are required:
`cors` with the exact origin, `credentials: true` on the server, and
`credentials: "include"` on the client fetch. Observed with the proxy in place:
cross-origin without credentials → `401`; with `credentials: "include"` → `200`. Observed
with `cors` removed: `TypeError: Failed to fetch` (no `Access-Control-Allow-Origin`).

---

## Question 11

Observed in the browser Console while logged in as Fatou:

```text
DELETE /api/events/e1  → 403
GET  /api/admin/users  → 403
```

Fatou has no Delete button on `e1` and no admin table, but hiding them in React would
protect **nothing**. The React code runs in the user's browser, where the user can open
DevTools, call `fetch` directly, or craft requests with `curl`. The real protection is on
the server: the ownership check in `DELETE` (403 for someone else's event) and
`requireRole("admin")` on the admin route (403 for a student). Hiding UI is only a
convenience; it is never a security boundary.

---

## Checkpoints verified

| Checkpoint | Observed |
|---|---|
| Ex 0 — `playground/hash.js` | two **different** hashes; `compare` → `true`, `false` |
| Ex 0 — `@requests/event.json` read by curl | `201` once logged in (`401` in the final state, because Ex 4 protects POST) |
| Register Fatou | `201`, `{"id":"u2","email":"fatou@events.dev","role":"student"}` |
| Register again | `409 EMAIL_TAKEN` |
| Short password | `422 VALIDATION_ERROR` |
| Login Fatou / wrong password / unknown email | `200`, `401`, `401` (same body for the two failures) |
| Ex 2 Part B — `await` removed from `compare` | wrong password → **`200`** (logged in as admin); `await` restored → `401` |
| Login sets a cookie | `connect.sid=...; HttpOnly; SameSite=Lax` |
| `/me` with / without cookie | `200` / `401` |
| Logout then `/me` | `204`, then `401` |
| POST event without / with login | `401` / `201`, `ownerId` from the session |
| Fake `ownerId` in the body | ignored; server saved `ownerId:"u2"` |
| Delete admin event / unknown / own | `403` / `404` / `204` |
| Ex 5 — red message on a refused delete | `You are not allowed to do this.` in `<p class="error">`, event still listed |
| Ex 3 — curl cookie jar (4 commands) | `/me` 200 → no cookie 401 → logout 204 (0 bytes) → `/me` 401 |
| Admin route as Fatou / as admin | `403` / `200` with event counts |
| Admin deletes Fatou's event | `204` |
| Restart while logged in | `/me` → `401`; the page returns to the login form on the next 401 |
| Logged out / Fatou / admin delete buttons | 0 / only her own / every event |
| Admin panel | only for admin; rows `admin 3`, `fatou 0` |
| Cross-origin with proxy + cors | no credentials `401`; `credentials:"include"` `200` |
| Cross-origin without `cors` | `TypeError: Failed to fetch` |
