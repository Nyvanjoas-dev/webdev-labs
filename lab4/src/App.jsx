import { useEffect, useState } from "react";
import CourseList from "./components/CourseList.jsx";
import AddCourseForm from "./components/AddCourseForm.jsx";
import Clock from "./playground/Clock.jsx";

function wait(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Search the code, or the start of a word in the title. Matching the start of a
// title word avoids accidental matches such as "cs" inside "Physics".
function courseMatches(course, query) {
  const search = query.trim().toLowerCase();
  if (search === "") {
    return true;
  }
  if (course.code.toLowerCase().includes(search)) {
    return true;
  }
  return course.title
    .toLowerCase()
    .split(/\s+/)
    .some((word) => word.startsWith(search));
}

function App() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sortBy, setSortBy] = useState("code");
  const [semester, setSemester] = useState("fall");
  const [showClock, setShowClock] = useState(false);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        // Exercise 13 — make fall slow and spring fast, to expose the race.
        await wait(semester === "fall" ? 2000 : 300);

        const url = semester === "fall" ? "/courses.json" : "/courses-spring.json";
        const response = await fetch(url);

        if (!response.ok) {
          throw new Error(`Server answered ${response.status}.`);
        }

        const data = await response.json();
        if (!ignore) {
          setCourses(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [semester]);

  useEffect(() => {
    const openCount = courses.filter((course) => course.enrolled < course.seats).length;
    document.title = `${openCount} open courses — DAUST`;
  }, [courses]);

  const fullCount = courses.filter((course) => course.enrolled >= course.seats).length;
  const seatsLeft = courses.reduce(
    (sum, course) => sum + (course.seats - course.enrolled),
    0
  );
  const totalSeats = courses.reduce((sum, course) => sum + course.seats, 0);

  const visible = courses
    .filter((course) => courseMatches(course, query))
    .filter((course) => !onlyOpen || course.enrolled < course.seats);

  const sorted = [...visible].sort((a, b) =>
    sortBy === "left"
      ? a.seats - a.enrolled - (b.seats - b.enrolled)
      : a.code.localeCompare(b.code)
  );

  function handleEnrol(id) {
    setCourses((prev) =>
      prev.map((course) =>
        course.id === id && course.enrolled < course.seats
          ? { ...course, enrolled: course.enrolled + 1 }
          : course
      )
    );
  }

  function handleDrop(id) {
    setCourses((prev) =>
      prev.map((course) =>
        course.id === id && course.enrolled > 0
          ? { ...course, enrolled: course.enrolled - 1 }
          : course
      )
    );
  }

  function handleRemove(id) {
    setCourses((prev) => prev.filter((course) => course.id !== id));
  }

  function handleAdd(course) {
    setCourses((prev) => [...prev, course]);
  }

  return (
    <main>
      <h1>DAUST Courses</h1>

      <p>
        {courses.length} courses · {fullCount} full · {seatsLeft} seats left ·{" "}
        {totalSeats} seats in total
      </p>

      <div className="toolbar">
        <label htmlFor="search">
          Search
          <input
            id="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>

        <label htmlFor="sort">
          Sort
          <select
            id="sort"
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
          >
            <option value="code">Code</option>
            <option value="left">Seats left</option>
          </select>
        </label>

        <label htmlFor="semester">
          Semester
          <select
            id="semester"
            value={semester}
            onChange={(event) => setSemester(event.target.value)}
          >
            <option value="fall">Fall</option>
            <option value="spring">Spring</option>
          </select>
        </label>

        <label className="inline" htmlFor="only-open">
          <input
            id="only-open"
            type="checkbox"
            checked={onlyOpen}
            onChange={(event) => setOnlyOpen(event.target.checked)}
          />
          Show only open courses
        </label>

        <label className="inline" htmlFor="show-clock">
          <input
            id="show-clock"
            type="checkbox"
            checked={showClock}
            onChange={(event) => setShowClock(event.target.checked)}
          />
          Show clock
        </label>
      </div>

      {loading && <p>Loading courses…</p>}
      {error && <p className="error" role="alert">{error}</p>}

      {!loading && !error && (
        <CourseList
          courses={sorted}
          onEnrol={handleEnrol}
          onDrop={handleDrop}
          onRemove={handleRemove}
        />
      )}

      <AddCourseForm onAdd={handleAdd} existingCodes={courses.map((course) => course.code)} />

      {showClock && <Clock />}
    </main>
  );
}

export default App;
