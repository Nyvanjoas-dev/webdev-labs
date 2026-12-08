# Lab 3 — Asynchronous JavaScript: Answers

**Student:** Yvan-joas Noutchogouin

Every result below marked **Observed** was produced by running the file with Node.js
(`node app.js`) or in a real browser (Microsoft Edge, automated with Playwright). There are
no remaining manual browser checks.

---

## Exercise 1 — Understanding asynchronous execution

### Part A — Predict the output

**Prediction**

1. `A`, then `C`, then `B`.
2. `"B"` does not appear between `"A"` and `"C"` because `setTimeout` does not run its
   callback immediately. It registers a timer callback (a macrotask). The current
   synchronous code runs to the end first (`A`, `C`), and only then does the event loop
   pick up the timer callback (`B`).
3. With `1000` instead of `0`, the order is still `A`, `C`, `B`; `B` simply appears about
   one second later. The delay changes the timing, not the order.

**Observed**

```text
--- Part A ---
A
C
B
```

### Part B — Add more timers

**Prediction**

```text
1
4
3
2
```

`4` is synchronous, so it comes before both timers. The `0` ms timer (`3`) runs before the
`1000` ms timer (`2`). The `0` millisecond timer still executes after `"4"` because its
callback is a macrotask: it waits until the synchronous call stack is empty.

**Observed**

```text
--- Part B ---
1
4
3
2
```

### Part C — Build a timeline

**Timeline**

```text
Start
  ↓
End
  ↓  (+1 s)
Timer 2
  ↓  (+1 s more)
Timer 1
```

**Why:** `Start` and `End` are synchronous. The two timers are scheduled at the same time:
`Timer 2` has a 1000 ms delay and `Timer 1` has a 2000 ms delay, so `Timer 2` fires first.

**Observed**

```text
--- Part C ---
Start
End
Timer 2
Timer 1
```

---

## Exercise 2 — Callbacks and delayed work

### Part A — Create a delay function

`delay("Hello!", 2, callback)` logs `Hello!` after 2 seconds, then calls the callback,
which logs `Finished`.

**Observed**

```text
Hello!
Finished
```

### Part B — Multiple steps

**Observed**

```text
Step 1
Step 2
Step 3
Done!
```

Each step is started inside the callback of the previous one, so a step never starts before
the previous one has finished.

### Part C — Observe the problem

**Observed**

```text
Step 1
Step 2
Step 3
Done!
```

**Questions**

1. The code becomes increasingly indented because each step must wait for the previous one.
   A callback can only be attached inside the callback that runs before it, so every new
   step adds one more level of nesting.
2. With ten steps, there would be ten nested callbacks, each one indented one level deeper
   than the previous one. The code would be a staircase and very hard to read.
3. This style creates **callback hell**: the sequence is difficult to read, difficult to
   reorder or reuse, and error handling has to be repeated at every level. This is exactly
   the problem that Promises (and then `async/await`) solve.

---

## Exercise 3 — Your first Promises

### Part A — Create a Promise

`wait(2)` returns a Promise that resolves after two seconds. `.then()` runs when it resolves.

**Observed**

```text
Two seconds have passed!
```

### Part B — Resolve a value

`resolve()` sends nothing; `resolve("Two seconds have passed!")` sends a value to the next
`.then((message) => ...)`.

**Observed**

```text
Two seconds have passed!
```

### Part C — Chain Promises

**Observed**

```text
Start
1 second
2 seconds
3 seconds
Finished
```

**Question — why `return wait(1);`?**

`return` gives the Promise to the chain. The next `.then()` waits for that Promise to
settle. Without `return`, the next `.then()` runs immediately (with `undefined`), while the
timer is still pending: the steps would overlap and the order would no longer be guaranteed.

---

## Exercise 4 — Promises and errors

### Part A — Create a random result

`checkServer()` resolves with `"Server is online"` or rejects with
`"Server is unavailable"`, randomly.

**Observed (one run)**

```text
Error: Server is unavailable
```

**Observed (another run)**

```text
Server is online
```

### Part B — Add `finally`

**Observed (one run)**

```text
--- Part B ---
Attempt 1: Server is online
Attempt 3: Server is online
Attempt 4: Server is online
Attempt 2: Server is unavailable
Attempt 1: Request finished.
Attempt 2: Request finished.
Attempt 3: Request finished.
Attempt 4: Request finished.
```

**Questions**

1. `.then()` runs when the Promise is **fulfilled** (the operation succeeded).
2. `.catch()` runs when the Promise is **rejected** (the operation failed).
3. `.finally()` runs **once, after the Promise settles**, whether it succeeded or failed.

---

## Exercise 5 — Rewrite Promises using `async/await`

### Part A — Convert the code

**Observed**

```text
--- Part A ---
Step 1
Step 2
Step 3
```

### Part B — Add error handling

**Observed**

```text
--- Part B ---
Success: the step completed.
Caught: The step failed.
Done.
```

`try` wraps the awaited call. A rejection becomes a thrown error caught by `catch`.

### Part C — Explain the difference

The `async/await` version reads from top to bottom, like synchronous code, and uses one
`try/catch` block. The `.then().then().catch()` version is chainable and still correct, but
it is harder to follow when the sequence grows. Both approaches work with Promises; the
important point is that `await` does not replace Promises, it consumes them.

---

## Exercise 6 — Your first `fetch()`

### Part A — Make the request

**Observed**

```text
--- /users ---
status: 200
ok: true
content-type: application/json; charset=utf-8
users: 10 objects
```

**Verified in a real browser** (Microsoft Edge, automated with Playwright): the browser
console printed the `Response` data, including `status: 200`, `ok: true`, the
`content-type` header and the 10 parsed user objects.

### Part B — Check the response

`response.status` is the HTTP status code (`200` here). `response.ok` is `true` when the
status is between 200 and 299.

For `https://jsonplaceholder.typicode.com/does-not-exist`, **`fetch` does not reject**: it
resolves normally with `status: 404` and `ok: false`.

**Observed**

```text
--- /does-not-exist ---
status: 404
ok: false
content-type: application/json; charset=utf-8
body: {}
```

### Part C — Convert the response to JSON

`await fetch(...)` gives a `Response` as soon as the headers arrive. The body is still a
stream; `response.json()` reads that stream and parses it, which is another asynchronous
operation. That is why it also needs `await`.

**Observed:** an array of 10 user objects. For example, the first user is
`Leanne Graham <Sincere@april.biz>` (the live API's email, not the `leanne@example.com`
shown in the lab example).

**Verified in a real browser** (Microsoft Edge, automated with Playwright): the console
printed the array of 10 user objects, with the same fields as the Node run.

---

## Exercise 7 — Build a user list

The page fetches the users, checks `response.ok`, parses the JSON, loops through the array,
creates one `<li>` per user with the name and email, and updates the status message.

**Verified in a real browser** (Microsoft Edge, automated with Playwright): the status read
`Users loaded successfully (10).`, the list had 10 items, and the first item was
`Leanne Graham` / `Sincere@april.biz`.

---

## Exercise 8 — Loading and error states

The page shows `Loading...` before the request. On success it renders the users and shows
`Users loaded successfully (10).`. On failure it shows `Could not load users.`. The
`finally` block updates the loading message in both cases.

The error button loads `https://jsonplaceholder.typicode.com/does-not-exist`. Since `fetch`
does not reject on a `404`, the code checks `response.ok` and throws
`Request failed with status 404.`, which is caught.

**Verified in a real browser** (Microsoft Edge, automated with Playwright): the first load
showed `Users loaded successfully (10).`; clicking **Test error state** showed `Loading...`
then `Could not load users.` with the list emptied; clicking **Load users** again recovered
the 10 items.

---

## Exercise 9 — Sequential vs parallel requests

### Part A — Sequential

**Observed**

```text
sequential: 4.525s
Sequential total: ~4525 ms (≈ 4500 ms)
```

### Part B — Parallel

**Observed**

```text
parallel: 2.012s
Parallel total: ~2012 ms (≈ 2000 ms)
```

**Questions**

1. The sequential version takes about **4.5 s** (2 s + 1 s + 1.5 s).
2. The parallel version takes about **2 s**, the duration of the longest request.
3. The parallel version is faster because all three promises start immediately; the total
   is the longest single wait, not the sum of the waits.
4. No. If `getNews()` depended on the result of `getCourses()`, news could not start before
   courses finished. Pairing them in `Promise.all` would break that dependency; the calls
   must stay sequential (await courses, then start news).

---

## Exercise 10 — A search interface

The form prevents the default submit, reads and trims the query, shows `Searching...`,
fetches the users, filters by name (case-insensitive), renders the matches, shows
`No users found.` when the list is empty, and shows `Could not load users.` on failure.

`renderUsers()` and `showMessage()` keep the handler focused on coordinating the operation.

**Verified in a real browser** (Microsoft Edge, automated with Playwright): `leanne` gave
`Found 1 user(s).` with one result; `zzzz-no-match` gave `No users found.` with no results;
a deliberately aborted request gave `Could not load users.` with no results.

---

## Exercise 11 — The race condition challenge

**Observed (random order, one run)**

```text
--- Random order (the lab) ---
Results for "web development"
Results for "web"
```

The order is unpredictable: it depends on which random timer finishes first.

**Observed (deterministic demos)**

```text
--- Raw race: the stale answer overwrites the new one ---
display (new request): Results for "web development"
display (old request): Results for "web"

--- Guarded race: only the newest answer is displayed ---
display: Results for "web development"
ignored stale answer: Results for "web"
```

**Question — how to prevent an old request from replacing a newer result?**

Two common fixes:

1. **Track the latest request.** Keep a counter (or the query string). Increment it for each
   new search. When a response arrives, ignore it if its id is not the latest one. This is
   the guard demonstrated above.
2. **Cancel the previous request** with `AbortController`: call `controller.abort()` before
   starting the new `fetch`, and catch the resulting `AbortError`. The browser then never
   delivers the old result.

Debouncing the input (waiting until the user stops typing) reduces the number of requests
but does not by itself guarantee the order of the answers.

---

## Exercise 12 — Mini project: Course Dashboard

The page has one **Load Dashboard** button. On click it shows `Loading dashboard...`,
disables the button, and starts `getCourses()` and `getAnnouncements()` at the same time with
`Promise.all`. It renders:

- `CS210 — Web Development`
- `CS220 — Mobile Development`
- each announcement title

On success it shows `Dashboard loaded.`; if either operation fails it shows
`Could not load the dashboard.`; `finally` re-enables the button.

**Verified in a real browser** (Microsoft Edge, automated with Playwright): clicking the
button showed `Loading dashboard...` with the button disabled, then `Dashboard loaded.` with
the two courses and two announcements; ticking **Simulate a failure** showed
`Could not load the dashboard.` and re-enabled the button.

---

## Final Challenge — Student Dashboard (Option A)

The page displays student information, enrolled courses, upcoming assignments, and
announcements fetched from JSONPlaceholder. It uses:

- `async/await` and `Promise.all`
- one `fetch()` with a `response.ok` check
- `try/catch` and a `finally`
- a loading state (`Loading dashboard...`) and an error state
  (`Could not load the dashboard.`)
- JSON data and arrays of objects
- DOM rendering with dedicated `renderStudent`, `renderCourses`, `renderAssignments`, and
  `renderAnnouncements` functions
- an event listener on the **Load dashboard** button

**Verified in a real browser** (Microsoft Edge, automated with Playwright): the page showed
`Loading dashboard...` with the button disabled, then `Dashboard loaded successfully.` with
the student block, 3 courses, 3 assignments and 4 announcements; ticking
**Simulate a failure** showed `Could not load the dashboard.` and re-enabled the button.

---

## Reflection Questions

### 1. `fetch("/api/users")` vs `await fetch("/api/users")`

`fetch(...)` starts the request and returns a Promise immediately; the code continues
without the response. `await fetch(...)` pauses the `async` function until the Promise
settles, and gives the `Response` object. `await` can only be used inside an `async`
function (or at the top level of a module).

### 2. What does a Promise represent?

The eventual result of an asynchronous operation. It is a placeholder that will either
produce a value or an error later.

### 3. What are the three states of a Promise?

**Pending**, **fulfilled**, and **rejected**. Once settled (fulfilled or rejected), a
Promise does not change state again.

### 4. Why does the timer example print `A`, `C`, `B`?

`A` and `C` are synchronous. `setTimeout` registers a callback in the timer queue and
returns immediately. The synchronous code finishes (`A`, `C`), then the event loop runs
the timer callback (`B`). A `0` ms delay means "as soon as possible after the current
synchronous work", not "immediately".

### 5. `.then()` vs `await`

`.then()` registers a callback on a Promise and returns a new Promise, so chains are
built with `.then().then()`. `await` pauses the current `async` function and resumes it
with the resolved value; errors are handled with `try/catch`. Both consume Promises.

### 6. Why `await response.json()` after `await fetch(...)`?

`fetch()` resolves when the response headers are available. The body is a stream that still
has to be read, and parsing JSON is asynchronous. `response.json()` returns a Promise, so it
must be awaited.

### 7. Why check `response.ok`?

Because `fetch` does not reject on HTTP error statuses such as `404` or `500`. It resolves
with `ok: false`. Checking `response.ok` (or the status) is how the application detects and
shows an error instead of trying to use an error body as data.

### 8. When should we use `Promise.all()`?

When several independent asynchronous operations can run in parallel and all results are
needed. `Promise.all` waits for all of them and rejects as soon as one rejects. It is not
appropriate when one operation depends on the result of another.

### 9. Why can asynchronous requests create race conditions?

Requests finish in an order that is not guaranteed by the order in which they were started.
A slower old request can resolve after a newer one and overwrite newer data or display stale
results. The fixes are to track the latest request, cancel the previous one
(`AbortController`), or debounce the user's input.

---

## Browser checks performed (automated)

All of the following were executed in **Microsoft Edge** (headless) through Playwright,
against a local static server:

- `exercise6` — `Response` data printed in the browser console: `status: 200`, `ok: true`,
  `content-type`, 10 users; missing URL: `status: 404`, `ok: false`, `body: {}`.
- `exercise7` — status `Users loaded successfully (10).`, 10 list items, first item
  `Leanne Graham / Sincere@april.biz`.
- `exercise8` — success, `Loading...`, `Could not load users.` on 404, then recovery.
- `exercise10` — `Found 1 user(s).` for `leanne`, `No users found.` for a non-match, and
  `Could not load users.` when the request was aborted.
- `exercise12` — loading state with disabled button, success with 2 courses and 2
  announcements, failure state with the button re-enabled.
- `final-challenge` — loading state, success with student + 3 courses + 3 assignments +
  4 announcements, failure state with the button re-enabled.

No browser console errors were observed (the expected `console.error` calls in the failure
paths were the only errors).
