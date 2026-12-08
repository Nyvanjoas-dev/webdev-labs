# Assignment Tracker — Lab 4 Final Challenge

Option A: an assignment tracker loaded from `public/assignments.json`.

## Component tree

```text
App
├── Toolbar                 summary, search input, "Only pending" checkbox
├── AssignmentList          empty / filtered-empty messages
│   └── AssignmentItem      one assignment, Mark done/pending, Delete
└── AddAssignmentForm       title, course, due date, validation
```

## Where the state lives, and why

| State | Lives in | Why |
|---|---|---|
| `assignments` | `App` | Shared by the summary, the list and the add form. It is the source of truth. |
| `loading` | `App` | The fetch belongs to `App`; the list must not render before the data arrives. |
| `error` | `App` | Same fetch; shown instead of a blank page. |
| `query` | `App` | The search box controls which assignments the list shows, and the list is lifted to `App` so the visible list is computed once. |
| `onlyPending` | `App` | Same reason: a filter shared by the toolbar and the list. |
| `form` (title, course, due) | `AddAssignmentForm` | Only the form needs the values while typing. `App` only receives the finished assignment through `onAdd`. |
| `error` (form) | `AddAssignmentForm` | Form-specific validation, reset after a successful add. |
| `done` per assignment | inside `assignments` in `App` | Toggling changes one element of the array; the child reports it with `onToggle(id)`. |

## Rules followed

- Arrays are never changed in place: add uses `[...prev, assignment]`, update uses
  `map` with a new object, remove uses `filter`.
- The counts (total, pending, overdue) and the visible list are **computed** on every
  render, not stored in state.
- The one effect (`fetch`) starts a request, so it has a cleanup: an `AbortController`
  aborts the request when the component unmounts.
- The form is controlled (`value` + `onChange`), uses `onSubmit`, real `<button>` elements,
  and every field has a `<label htmlFor>`.
- `<StrictMode>` stays on, and the browser console is clean.

## How it was tested

- Add an assignment with all three fields → it appears in the list and the form clears.
- Submit an empty form → validation message.
- Mark an assignment done/pending → the counters and the "Only pending" filter update.
- Delete an assignment → it disappears.
- Search by title or course; check the filtered-empty message.
- Reload with the network blocked → the error state; serve `[]` → the empty state.
- Verified in Microsoft Edge through Playwright, with no console errors.
