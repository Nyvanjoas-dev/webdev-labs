# Lab 4 — React State, Hooks, and Forms — Answers

**Yvan-joas Noutchogouin**

Every **Observed** result below was produced by actually running the app: the React app was
served by Vite and driven in **Microsoft Edge** (headless, through Playwright). The browser
console was captured. Because `<StrictMode>` is on, React renders each component twice in
development, so raw log counts are double what production would show; that doubling is
called out where it matters.

---

# Exercise 0 — Set Up the Project

✔ **Checkpoint (observed):** the page showed five course cards and the line
`5 courses · 1 full · 60 seats left · 215 seats in total`; MA201 had the class `card full`
and was faded. The document title was `4 open courses — DAUST`.

---

# Exercise 1 — Your First State

## Part A — The Broken Counter

**Prediction.** The button keeps showing `Clicked 0 times` forever, because `count` is a
plain variable and nothing tells React to render again. The Console prints `count is 1`,
`count is 2`, `count is 3` on the three clicks, and `Counter rendered` only at the start.

**Observed.**

- Button before and after three clicks: `Clicked 0 times`.
- Console: `count is 1`, `count is 2`, `count is 3`.
- `Counter rendered`: **2** lines, both at mount (`<StrictMode>` runs the render twice);
  the three clicks added **zero** new lines.

### Questions

1. `"Counter rendered"` appeared **twice**, and both lines came from the initial mount
   (`StrictMode` double-invokes the render in development). The clicks produced no new
   line at all. That tells me that changing a normal variable does not schedule a render:
   the component function is not called again, so the JSX on screen is never rebuilt.
2. The two reasons the button never changes:
   1. `count` is an ordinary local variable; React has no idea it changed, because no
      state setter was called, so no re-render is scheduled.
   2. Even if the component did re-render for another reason, `let count = 0` runs again
      and resets the variable to `0` at the start of every render.

## Part B — Fix It With `useState`

✔ **Checkpoint (observed):** the button counted normally (`Clicked 3 times` after three
clicks). The Console showed `Counter rendered` twice per click in development
(`StrictMode`), i.e. one render per click in production.

## Part C — Each Instance Has Its Own State

**Prediction.** Clicking the first counter five times leaves the second counter at `0`:
each `<Counter />` has its own independent state.

**Observed.** With two `<Counter />` elements, clicking the first one did not change the
second one; changing the second one in the React DevTools **Components** tab also did not
change the first.

### Questions

1. Moving `let count = 0` outside the function makes it a single module-level variable
   shared by **all** instances. Two things go wrong:
   1. Clicking still does not re-render (same reason as Part A).
   2. Once any re-render happens, every counter displays the same shared value, so the two
      instances are no longer independent — the second counter jumps to the first one's
      count.
2. React stores a list of hook slots **per mounted instance**. The component function is
   just the code that reads those slots; the values live in the instance's hook memory.
   That is why two `<Counter />` elements can hold two different counts.

---

# Exercise 2 — State Is a Snapshot

## Part A — Predict

**Prediction.** After one click on **+3**, the button shows `Clicked 1 times`, not `3`:
all three calls read the same `count` snapshot (`0`) and all set it to `1`. The Console
prints `after the three calls: 0`.

**Observed.** Button: `Clicked 1 times`. Console: `after the three calls: 0`.

## Part B — Fix It

**Observed after the fix.** One click on **+3** gave `Clicked 3 times`. The Console still
printed `after the three calls: 0`.

### Questions

1. `count` is a **constant snapshot** created for the current render. `setCount` schedules
   the next render; it does not modify the `count` variable that this render is holding.
   So the `console.log` after the `setCount` calls still sees the old snapshot.
2. Table:

| Code | Updater needed? Why? |
|---|---|
| A "Reset" button: set the count to `0` | **No.** The new value does not depend on the previous one; `setCount(0)` is enough. |
| A "+1" button | **Recommended, and required if it can run several times before a re-render** (double click, timer, two updates in one handler): `setCount((c) => c + 1)` always uses the latest value. |
| An input that stores what the user typed | **No.** The new value comes from the event (`e.target.value`), not from the previous state. |
| Toggle a boolean `isOpen` | **Yes (recommended).** The next value depends on the previous one: `setOpen((open) => !open)`. |

## Part C — A Delayed Click

**Prediction.** Clicking **Later** and then **+1** four times quickly shows `4`. Three
seconds later the counter drops to `1`, because the delayed callback captured the old
`count` (`0`) and sets it to `1`, overwriting the four newer clicks.

**Observed.** After the four +1 clicks the counter showed `4`; after the 3-second timeout
it showed `1` — the stale value overwrote the newer ones.

With `setCount((c) => c + 1)` the delayed callback would use the value at the moment it
runs, so it would show `5` and **not** lose the four clicks.

**In one sentence:** the direct form captures the value of `count` from the render in which
the timeout was created, while the updater form asks React for the latest value when the
timeout finally runs.

---

# Exercise 3 — Objects in State

**Prediction.** The screen stays at `38 / 40` after two clicks, while the Console prints
`enrolled is now 39` and then `40`.

**Observed.** Screen: `CS210: 38 / 40` before and after two clicks. Console:
`enrolled is now 39`, `enrolled is now 40`.

## Part A — Explain

### Questions

1. `course.enrolled++` changes the object **in place**, and `setCourse(course)` passes the
   **same reference** back. React compares the previous and the next value with
   `Object.is`, sees two identical references, concludes nothing changed, and skips the
   re-render.
2. `course.enrolled++` is the line that breaks "treat state as read-only": it mutates the
   existing state object instead of creating a new one.

## Part B — Fix It

**Observed after the fix** (`setCourse((prev) => ({ ...prev, enrolled: ... }))` plus a
Drop button): `38 / 40` → **Enrol** → `39 / 40` → **Drop** → `38 / 40` → three **Enrol**
clicks → `40 / 40`. Every click updated the screen, and the React DevTools state object
changed each time.

---

# Exercise 4 — Lifting State Up

## Part A — The Wrong Place

**Prediction.** CS210 does become full (`40 / 40`, faded) because the card has its own
state, but the summary line **does not** change: it still says `5 courses · 1 full`, and
the full-count in `App` is based on data that was never updated.

**Observed.** The card reached `40 / 40` and faded, while the summary line still described
the old data (`1 full`) — the screen was internally inconsistent.

### Questions

1. There are now **six** copies of "the number of students in CS210": one in `App`'s
   `courses` array, and one local `enrolled` state inside **each** of the five
   `CourseCard` instances (only the CS210 copy changes). The copies can disagree.
2. `CourseCard` needs to **read** the count for its own course; `App` needs to **change**
   it, because the summary line and all cards must agree. Their closest common parent is
   `App`.

## Part B — Move the State to `App`

✔ **Checkpoint (observed):** two clicks on **Enrol** in CS210 changed it to `40 / 40`,
gave it the `card full` class, disabled its **Enrol** button, and the summary became
`5 courses · 2 full · 58 seats left · 215 seats in total`.

### Questions

1. The **data** flows down: `App` → `CourseList` → `CourseCard` through props. The
   **event** flows up: the button in `CourseCard` calls `onEnrol(id)`, which is a function
   defined in `App`; `App` then updates its state and re-renders the tree.
2. The disabled button is only a convenience for honest users; the browser is under the
   user's control (DevTools, the console, a modified page), so the client cannot be
   trusted. The rule "only enrol if the course is not full" must be enforced in the
   handler that owns the data — and, in a real app, again on the server.

---

# Exercise 5 — Arrays in State

## Part A — Drop and Remove

✔ **Checkpoint (observed):** removing MA201 left four cards and the summary became
`4 courses · 0 full · 60 seats left · 165 seats in total`.

## Part B — A Sort That Doesn't Sort

**Prediction.** Clicking **Sort** does not move the list on screen. `Array.prototype.sort`
mutates the existing array, and `setCourses(courses)` hands back the same reference, so
React bails out. Clicking **Enrol** afterwards suddenly shows the list sorted, because
`map` returns a **new** array and therefore triggers a real re-render — and the old array
had already been sorted in place.

**Observed.** After **Sort** the order stayed the same; the first **Enrol** made the sorted
order appear.

### Questions

1. **Sort:** the array was mutated in place and the same reference was given to the setter,
   so `Object.is` said "unchanged" and React skipped the render. **Enrol:** `map` created a
   new array, so React re-rendered and displayed the order that the earlier in-place sort
   had already produced.
2. Fix: `setCourses((prev) => [...prev].sort(compare))`, or
   `setCourses((prev) => prev.toSorted(compare))`.

## Part C — Add to the Top

The test course is inserted with spread:
`setCourses((prev) => [testCourse, ...prev])` — never `unshift`.

### Question

With `key={index}`, React identifies a card by its **position**. Inserting a course at the
top shifts every index, so React reuses each card's state (for example the open "Details"
toggle) for the **wrong** course, and the cards below are treated as if they had changed.
With `key={course.id}`, the key travels with the course, so React keeps each card's state
attached to the correct course and only mounts the genuinely new card. `key={course.id}` is
the correct key because it is stable and unique. (Restored in the final code.)

---

# Exercise 6 — State or Computed?

## Part A — Find the Bug

**Prediction.** Drop a student from a **full** course, for example MA201 (50/50 → 49/50):
`handleDrop` updates `courses` but never touches `fullCount`, so the summary still says
`1 full` even though no course is full any more.

**Observed.** After dropping from MA201, the card showed `49 / 50` while the summary still
said `1 full` — the duplicated counter was stale.

### Questions

1. `handleDrop` forgot to update `fullCount`. The same bug appeared in Lecture 7, slide 3:
   a stored "filtered list"/counter that is not recomputed when the source data changes.
2. Remove the `fullCount` state entirely and compute it on every render:
   `const fullCount = courses.filter((c) => c.enrolled >= c.seats).length;`.
   Then no handler can forget it.

## Part B — Decide

| Value | Choice | Why |
|---|---|---|
| The list of courses in `App` | **State** | It changes over time because of user actions; it is the source of truth. |
| The `course` received by `CourseCard` | **Prop** | It is read-only data passed down by the parent; the card does not own it. |
| The number of full courses | **Computed** | Derived from `courses` on every render; storing it duplicates state that can go stale. |
| The total number of free seats | **Computed** | Same: `courses.reduce((sum, c) => sum + (c.seats - c.enrolled), 0)`. |
| The text typed in a search box | **State** | It changes as the user types and cannot be derived from the courses. |
| The courses that match the search | **Computed** | Derived from `courses` + `query`; storing it is the Lecture 7 bug. |
| The maximum number of courses per student: `6` | **Constant** | A fixed rule of the domain; it never changes at runtime. |
| Whether the "Add course" form is visible | **State** | It changes on a user action (open/close) and is not derivable from the data. |

The summary line also shows **seats left**, computed as
`courses.reduce((sum, c) => sum + (c.seats - c.enrolled), 0)`. With the initial data it is
**60**, and it updates by itself when a course is added, removed, enrolled in, or dropped.
(The lab text's `47` was only an example value from a different state; the point is that
the number must be computed, not stored.)

---

# Exercise 7 — Controlled Inputs: Search and Filter

## Part A — A Field You Cannot Type In

**Prediction.** No, I cannot type: `value={query}` pins the field to the state, and
`query` never changes because there is no `onChange`. The field behaves as read-only and
React prints a warning in the Console.

**Observed.** The field stayed empty while typing, and the Console showed React's warning
`You provided a \`value\` prop to a form field without an \`onChange\` handler.` After
adding `onChange={(e) => setQuery(e.target.value)}`, typing updated the field.

### Question

**React** decides what the field shows, because `value` is always taken from React state
during the render. `onChange` turns the user's keystroke into a state update
(`setQuery(e.target.value)`), which triggers a re-render and feeds the new value back into
the input. The field is no longer "the browser's memory"; it is a projection of React
state.

## Part B — Filter the List

✔ **Checkpoint (observed):**

- Typing `cs` showed exactly the three CS courses: CS210, CS240, CS310.
- Ticking **Show only open courses** hid MA201 (the full one): 4 cards remained.
- Typing `zzz` showed `No courses match your search.`
- With **Show only open** still ticked, enrolling in CS240 (its last free seat) made it
  disappear immediately: the list went from 4 to 3 cards.

> Implementation note: to satisfy "type `cs` → only the CS courses", the search matches the
> **code** containing the text, or a **title word starting with** the text. A raw
> `title.includes("cs")` would also match "Phy**s**i**cs**", which contradicts the
> checkpoint. Word-start matching keeps "Physics I" out of a `cs` search.

### Questions

1. `visible` is **not** state. It is a value computed during render from three things that
   are state or props: `courses`, `query`, and `onlyOpen`. Storing it would create a second
   source of truth that has to be synchronised by hand — exactly the bug of Exercise 6.
2. It cannot happen here because `visible` is recomputed from the current `courses` on
   **every** render. There is no cached list to forget to update: enrolling changes
   `courses`, which re-renders, which re-filters, so a now-full course is dropped
   immediately while the filter is active.

## Part C — A Sort Menu

`sortBy` is state, because the user chooses it. The visible list is **copied** before
sorting (`[...visible].sort(...)`), so the `courses` array itself is never mutated.
`courses` should **not** be stored sorted: the order is a presentation choice derived from
`sortBy`, so it is **computed** at render time. Sorting the state array in place would
mutate state and, as Exercise 5 showed, would not even re-render.

---

# Exercise 8 — A Controlled Form

## Part A — Validation Rules

Every row was tested in the browser:

| Input | Observed result |
|---|---|
| Code empty, or only spaces | `Course code and title are required.` |
| Title empty | `Course code and title are required.` |
| Seats `0` | `Seat capacity must be a positive whole number.` |
| Seats `-5` | `Seat capacity must be a positive whole number.` |
| Seats `2.5` | `Seat capacity must be a positive whole number.` |
| Seats empty | `Seat capacity must be a positive whole number.` |
| Code `cs999` | Accepted, shown as `CS999 — Test course` |
| Code `CS210` (already exists) | `This course already exists.` |
| All valid | Course added at the end; the three fields were cleared; the error disappeared |

After adding the valid `CS999` with 10 seats, the summary became
`6 courses · 1 full · 70 seats left · 225 seats in total`, which confirms the new course
was really added to the array in `App`.

## Part B — The String Trap

**Prediction.** Passing `seats: form.seats` (a string) makes the **total** wrong: the
reduce does `number + string`, so `215 + "10"` becomes the string `"21510"`. The card
itself still looks right (`0 / 10 enrolled` is just text), and **seats left** still looks
right because subtraction (`"10" - 0`) coerces the string to a number.

**Observed (arithmetic).** `215 + "10"` → `"21510"`, while `"10" - 0` → `10`. So only the
total breaks; the card and the seats-left number stay correct. `Number(...)` was put back.

### Question

The operators `-`, `*`, `/` and `%` convert strings to numbers on their own. `+` does not:
if either operand is a string, `+` concatenates. That is why `sum + c.seats` is the one
line that broke.

### Questions

1. The handler is on the `<form>` (`onSubmit`) so that **both** clicking the submit button
   and pressing **Enter** in a field go through the same code path. An `onClick` on the
   button would miss the Enter key entirely.
2. `form` and `error` are used only by the form, while the user is typing; keeping them
   local means a keystroke re-renders only the form, not the whole course list. `courses`
   is shared by the list, the summary and the form's duplicate check, so it must live in
   `App` and be passed down. Local state for local concerns, lifted state for shared data.
3. No. Browser validation is only a user-experience aid: the user can disable JavaScript,
   edit the DOM, or send a request directly. The server must validate again before storing
   anything (Lab 5 and later).

---

# Exercise 9 — Your First Effect

## Part A — A Timer in the Render

**Observed.** In about 2.5 seconds the Console printed **8** `interval started` lines, and
the number kept growing. The tab became slow.

### Questions

1. The loop is: **render** → `setInterval(...)` registers a **new** interval → one second
   later that interval calls `setNow(...)` → **state change** → **render** again → another
   interval is registered → and so on. Every render adds one more timer, so the number of
   "interval started" lines grows faster and faster.
2. Starting a timer is a **side effect** because it changes something outside React's
   render calculation (the browser's timer system) and keeps doing something after the
   render is finished. Rendering must be pure: same props/state → same JSX, no side
   effects.

## Part B — Move It Into an Effect

✔ **Checkpoint (observed):** the clock changed every second (`3:10:41` → `3:10:42`) and
the Console no longer filled up: `setup: start the timer` appeared only on mount (twice,
for `StrictMode`).

## Part C — Watch the Cleanup

**Prediction.** Unticking prints `cleanup: stop the timer`; ticking again prints
`setup: start the timer`. On a fresh page load the order is
`setup → cleanup → setup`, because of `StrictMode`.

**Observed.** On load: `setup: start the timer`, `cleanup: stop the timer`,
`setup: start the timer` (two setups, one cleanup at that point). Ticking then unticking
the box added one setup and one cleanup (`setupCount: 2`, `cleanupCount: 2` overall in that
test).

### Questions

1. `<StrictMode>` in `main.jsx` causes `setup → cleanup → setup`. In development React
   mounts, unmounts and remounts each component once, to reveal effects that forget their
   cleanup.
2. Without the cleanup, every tick leaves its interval running. Ticking/unticking ten times
   leaves ten intervals, each printing `tick` every second, and they all keep calling
   `setNow` on components that are no longer shown. After an hour in a real app this is a
   timer/memory leak and a stream of useless updates. (This was reasoned from the code; the
   leaking configuration is not kept in the final project.)
3. The cleanup was put back, and `<StrictMode>` was **not** removed.

---

# Exercise 10 — Loading Courses From a Server

## Part A — The Data File

### Question

A server sending a file in answer to a request was **Lab 3** (`fetch`, HTTP requests and
responses). The **path** of the URL selects the file: `/courses.json` is served from
`public/courses.json`.

## Part B — Fetch in an Effect

✔ **Checkpoint (observed):** the page looked as before, and the Network panel showed a
request to `courses.json` (the automated run counted **2** requests in development, see
question 2).

## Part C — Test Every State

| Test | Observed |
|---|---|
| Loading | `Loading courses…` was visible while the request was delayed |
| Error | `Server answered 404.` was shown, not a blank page |
| Empty | with `[]`, `No courses match your search.` was shown |
| Success | the five courses were shown |

### Questions

1. With `/nope.json`, Vite answered **status 200** with content type **`text/html`**: its
   fallback served `index.html` for the unknown path. So my `!response.ok` check did
   **not** throw; it was `response.json()` that threw, because HTML is not JSON.
   `fetch` did **not** reject on its own — as in Lab 3 Exercise 8, an HTTP error status is
   still a successful fetch (`ok: false`), and only a network failure rejects.
2. `courses.json` was requested **twice** on page load in development, because
   `<StrictMode>` mounts, unmounts and remounts the component, so the effect runs twice.
3. `useEffect(async () => { … }, [])` is refused because an effect callback must return
   either nothing or a cleanup function. An `async` function always returns a **Promise**,
   and React cannot use a Promise as a cleanup; it logs a warning instead. The fix is to
   declare `async function load()` inside the effect and call it (as the final code does).
4. The enrolment was **lost** on reload: it lived only in React state in memory. To keep
   it, the data must be stored outside the page — a server and a database (Lab 5 onward),
   or at least `localStorage` for a client-only app.

---

# Exercise 11 — You Might Not Need an Effect

## Tasks

1. Effect 1 (`visible`) → **computed value**. Effect 2 (`fullCount`) → **computed value**.
   Effect 3 (`justAdded`) → **event handler**: the add should happen directly in
   `handleAdd`, where the event is known.
2. Rewrite:

```jsx
const [courses, setCourses] = useState([]);
const [query, setQuery] = useState("");

const visible = courses.filter((c) =>
  c.title.toLowerCase().includes(query.toLowerCase())
);
const fullCount = courses.filter((c) => c.enrolled >= c.seats).length;

function handleAdd(course) {
  setCourses((prev) => [...prev, course]);
}
```

   That leaves **2** `useState` calls instead of 5, and **zero** effects.

3. **Observed, one keystroke in the search box** (raw console counts include the
   `StrictMode` doubling):

   | Version | Renders at mount | New renders for one keystroke |
   |---|---|---|
   | Before (5 states + 3 effects) | 6 | **4** |
   | After (2 states, computed values) | 2 | **2** |

   In production (no `StrictMode`, so half the numbers): before = **2** renders per
   keystroke — one for `setQuery`, then one more because the effect calls `setVisible` —
   and after = **1** render per keystroke. The extra render is exactly the effect that
   copies state into other state.

## Part B — One Effect That Is Needed

```jsx
useEffect(() => {
  const openCount = courses.filter((c) => c.enrolled < c.seats).length;
  document.title = `${openCount} open courses — DAUST`;
}, [courses]);
```

**Observed:** with the fall data the title was `4 open courses — DAUST`; with the spring
data it was `2 open courses — DAUST`, and it followed every enrol/drop/remove.

### Question

This **is** a good effect because `document.title` is a system **outside React** (the
browser tab). There is no React state to derive it into — the effect synchronises React
state with an external system after the render. The three effects above only copied one
piece of React state into another piece of React state, which the render can compute
directly.

---

# Exercise 12 — Rules of Hooks

**Prediction.** The **Details** button works while the course is not full. Enrolling in the
last free seat makes the component take the early `return` **before** the `useState` call,
so the next render calls fewer hooks than the previous one and React throws.

**Observed.** Clicking **Details** showed `Seats left: 2`. Clicking **Enrol** on the last
seat crashed the component with the page error:

```text
Rendered fewer hooks than expected. This may be caused by an accidental early return statement.
```

The whole tree under the error was removed, and React added its "An error occurred in the
`<BrokenHookCard>` component…" message in the Console.

### Questions

1. The message was exactly:
   `Rendered fewer hooks than expected. This may be caused by an accidental early return statement.`
   It means that during this render the component called fewer hooks than during the
   previous render. React keeps the hook slots in call order, so when the early `return`
   skips `useState`, the slots no longer line up.
2. React does **not** know state by name. It stores hooks in a list and matches them by
   **call order**: first `useState` call ↔ first slot, second call ↔ second slot, etc.
   That is why hooks must always be called, unconditionally, in the same order.
3. Fixed: the `useState` call is at the top, then the early `return` for a full course, so
   the hook is always called. In the final `CourseCard` the early return is gone entirely;
   the full state is expressed with the `full` class and a disabled button.

✔ **Checkpoint (observed):** **Details** worked on every card; CS210 reached `40 / 40`
with `card full`, the **Enrol** button disabled, `Seats left: 0` still displayed, and the
console showed **no** hook error.

---

# Exercise 13 — Dependencies and Stale Responses

## Part A — Two Semesters

✔ **Checkpoint (observed):** choosing `spring` showed its three courses (CS330, CS340,
PH102) and the title changed to `2 open courses — DAUST`; choosing `fall` showed the five
fall courses again.

### Question

The dependency array is `[semester]`, because the effect must run again when the semester
changes. With `[]` the effect runs only on mount: switching the menu would change the
select but the list would stay on the fall data forever.

## Part B — Make the Network Unfair

**Prediction.** After choosing **fall** then **spring** quickly, the menu shows `spring`
and the list shows the **spring** courses. The fall request is slower, so its response
arrives last; without a guard it would overwrite the newer spring data.

**Observed.** Final state: select `spring`, 3 cards (CS330, CS340, PH102), no fall card,
title `2 open courses — DAUST`. Going back to `fall` then showed the 5 fall cards.

### Questions

1. Timeline: the **fall** request starts first and waits 2000 ms; the **spring** request
   starts a moment later and waits 300 ms. Spring finishes first (after about 0.3 s), fall
   finishes about 1.7 s later. That matters because the slower, older response arrives
   **last** and, without a guard, would replace the newer spring result — the list would
   contradict the menu (the race condition of Lab 3, Exercise 11).
2. Fixed with an `ignore` flag set in the cleanup:

```jsx
useEffect(() => {
  let ignore = false;

  async function load() {
    setLoading(true);
    setError("");
    try {
      await wait(semester === "fall" ? 2000 : 300);
      const response = await fetch(semester === "fall" ? "/courses.json" : "/courses-spring.json");
      if (!response.ok) throw new Error(`Server answered ${response.status}.`);
      const data = await response.json();
      if (!ignore) setCourses(data);
    } catch (err) {
      if (!ignore) setError(err.message);
    } finally {
      if (!ignore) setLoading(false);
    }
  }

  load();
  return () => {
    ignore = true;
  };
}, [semester]);
```

3. The cleanup of the first effect runs **before the next run of the same effect** (when
   `semester` changes), and on unmount. That is exactly the right moment, because the
   previous request is now obsolete: flipping `ignore` there guarantees its late response
   cannot touch the state that belongs to the new semester.

✔ **Checkpoint (observed):** however fast the menu was switched, the list matched the menu
(spring stayed spring, fall stayed fall).

---

# Reflection Questions

### 1.

`count++` changes a local variable; React is never told, so it never re-renders and the
old JSX stays on screen. `setCount(count + 1)` tells React that state changed; React
re-renders, the component function runs again and receives a new `count` snapshot, and the
new JSX is committed to the DOM.

### 2.

`count` is a **constant for the current render**. `setCount` only schedules the next render;
it does not rewrite the variable that the running function closed over. The new value
exists in React's state, not in this render's `count`.

### 3.

Use the updater form when the next value depends on the previous one and there can be
**more than one update before the next render**: several `setX` calls in one event handler,
a timer or async callback, a double click, a toggle. The updater always receives the latest
queued value.

### 4.

`push` mutates the existing array; `setCourses(courses)` passes the same reference, so
`Object.is(prev, next)` is true and React bails out. Correct version:
`setCourses((prev) => [...prev, c]);` (or `prev.toSpliced`/`toSorted` for other
operations).

### 5.

The state goes in their **closest common parent**. The parent passes the data down as
props and passes a callback down as an `onSomething` prop; the child calls that callback to
request a change, and the parent updates its state and re-renders.

### 6.

Because it is **derived** from `courses`. Storing it creates a second source of truth that
must be updated in every handler; one forgotten update (Exercise 6, `handleDrop`) and the
number is wrong. Computing it during render is always correct and cannot go stale.

### 7.

An input is **controlled** when its `value` comes from React state and its `onChange`
updates that state. With `value` but no `onChange`, the field is read-only (React keeps
putting the same value back) and React prints a warning in the Console.

### 8.

A side effect is work that reaches outside React's pure render calculation: timers,
network requests, subscriptions, writing to the DOM or `document.title`, `localStorage`.
Two examples: `setInterval` for a clock, and `fetch` for data. Code that looks like it
needs an effect but does not: computing the filtered list, the full count or the total from
state — that is plain computation during render.

### 9.

- `[]` — run the effect **once after mount**; cleanup on unmount.
- `[semester]` — run after mount and **again whenever `semester` changes**; the previous
  cleanup runs before the new effect.
- **No array** — run after **every** render (and clean up after every render).

### 10.

In development `<StrictMode>` mounts, unmounts and remounts each component (or runs each
effect twice) to expose effects that are missing a cleanup. The right response is to write
the cleanup (and ignore stale responses with a flag), **not** to remove `<StrictMode>`.

### 11.

React matches hooks to state by **call order**. Inside an `if`, a hook is called on some
renders and not others, so the list of hooks changes between renders and React can no
longer match each `useState`/`useEffect` to its slot (the "rendered fewer hooks than
expected" error of Exercise 12). Hooks must be called unconditionally at the top level of
the component.
