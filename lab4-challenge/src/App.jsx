import { useEffect, useState } from "react";
import Toolbar from "./components/Toolbar.jsx";
import AssignmentList from "./components/AssignmentList.jsx";
import AddAssignmentForm from "./components/AddAssignmentForm.jsx";
import { formatDate, isOverdue, todayISO } from "./date.js";

function App() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [onlyPending, setOnlyPending] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");

      try {
        const response = await fetch("/assignments.json", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Server answered ${response.status}.`);
        }

        setAssignments(await response.json());
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      controller.abort();
    };
  }, []);

  const pendingCount = assignments.filter((assignment) => !assignment.done).length;
  const overdueCount = assignments.filter(isOverdue).length;

  const visible = [...assignments]
    .filter((assignment) =>
      `${assignment.title} ${assignment.course}`
        .toLowerCase()
        .includes(query.trim().toLowerCase())
    )
    .filter((assignment) => !onlyPending || !assignment.done)
    .sort((a, b) => a.due.localeCompare(b.due));

  function handleAdd(assignment) {
    setAssignments((prev) => [...prev, assignment]);
  }

  function handleToggle(id) {
    setAssignments((prev) =>
      prev.map((assignment) =>
        assignment.id === id
          ? { ...assignment, done: !assignment.done }
          : assignment
      )
    );
  }

  function handleRemove(id) {
    setAssignments((prev) => prev.filter((assignment) => assignment.id !== id));
  }

  return (
    <main>
      <h1>Assignment Tracker</h1>

      {loading && <p>Loading assignments…</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <Toolbar
            query={query}
            onQueryChange={setQuery}
            onlyPending={onlyPending}
            onOnlyPendingChange={setOnlyPending}
            total={assignments.length}
            pending={pendingCount}
            overdue={overdueCount}
          />

          <AssignmentList
            assignments={visible}
            total={assignments.length}
            onToggle={handleToggle}
            onRemove={handleRemove}
          />
        </>
      )}

      <AddAssignmentForm onAdd={handleAdd} />

      <p><small>Today is {formatDate(todayISO())}.</small></p>
    </main>
  );
}

export default App;
