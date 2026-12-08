# Lab 6 Final Challenge — Campus Events with JWT

Yvan-joas Noutchogouin

Same app as `lab6/`, but sessions are replaced by a **JWT access token + rotating refresh
token**.

## Design

- **Access token**: a JWT signed with `JWT_SECRET` (from `.env`), carrying `sub` (user id)
  and `role`, valid **15 minutes**. Returned in the JSON body of `POST /api/auth/login` as
  `{ token, user }`, and sent on every protected request as
  `Authorization: Bearer <token>`. `requireAuth` verifies it with `jwt.verify` and loads the
  user from `payload.sub`.
- **Refresh token**: 32 random bytes (`crypto.randomBytes`), stored **server-side in a
  `Map`** (not signed, not guessable) with a 7-day expiry. Sent as an `httpOnly` cookie with
  `Path=/api/auth`, so the browser only shows it to the auth routes.
- **Rotation**: `POST /api/auth/refresh` deletes the presented token **before** issuing a
  new access token *and* a new refresh token, so the old one immediately stops working.
  `POST /api/auth/logout` deletes it from the `Map` and clears the cookie.
- **Client**: the access token lives in a **module variable** — memory only, never
  `localStorage`. `api()` adds the `Authorization` header, and on a `401` it refreshes once
  and retries the original request. `restoreSession()` runs `POST /api/auth/refresh` on
  startup instead of `/api/auth/me`.
- **Single-flight refresh**: refresh tokens are single-use, and React `<StrictMode>` runs
  the startup effect twice in development. Two concurrent refreshes would make the loser
  fail (and the server clears the cookie), logging the user out on every reload. All
  callers therefore share one in-flight refresh promise.
- The **Vite proxy** is kept, so the refresh cookie travels same-origin exactly like the
  session cookie did in Exercise 5. `express-session` was removed; `jsonwebtoken` and
  `cookie-parser` were added.

## How I tested it

**Token expiry** — set `ACCESS_TTL = "20s"`, then:

- API: logged in, waited **30 s**, and called `/api/auth/me` with the original token →
  `401 INVALID_TOKEN`. Called `POST /api/auth/refresh` with the cookie → `200` with a new
  token, which then answered `/me` `200`. Replaying the **old** refresh cookie →
  `401 INVALID_REFRESH` (rotation confirmed). Creating an event with the refreshed token →
  `201`.
- Browser (Edge, automated): registered through the form, added an event, waited **30 s**
  untouched, added a second event → it appeared **without logging in again**; the header
  still showed the user. Reloading kept the session. `localStorage` and `sessionStorage`
  were both **empty** (token only in memory).

**Logout** — clicking **Log out** called `POST /api/auth/logout` → `204`, the
`refreshToken` cookie was cleared (`context.cookies()` returned `[]`), and a later
`POST /api/auth/refresh` answered `401`. After a reload the page stayed on the login form
with no refresh cookie present.

**Everything else re-run fresh**: register `201` / login `200` with a 3-part JWT,
`/me` `200` with Bearer and `401` without, `POST /api/events` `401` without a token and
`201` with `ownerId` taken from the token, `DELETE` `403` for someone else's event,
`GET /api/admin/users` `403` for a student. `npm run lint` and `npm run build` are clean.

**Known trade-off**: because refresh tokens are single-use, two browser tabs sharing one
cookie will log each other out if both refresh at the same moment. That is the direct
consequence of the "the old one stops working" requirement.
