import { useState } from "react";

const EMPTY_FORM = { title: "", course: "", due: "" };

function AddAssignmentForm({ onAdd }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const title = form.title.trim();
    const course = form.course.trim();
    const due = form.due;

    if (title === "" || course === "" || due === "") {
      setError("Title, course and due date are required.");
      return;
    }

    if (Number.isNaN(new Date(`${due}T00:00:00`).getTime())) {
      setError("The due date must be a real date.");
      return;
    }

    onAdd({
      id: crypto.randomUUID(),
      title,
      course: course.toUpperCase(),
      due,
      done: false,
    });

    setForm(EMPTY_FORM);
    setError("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add an assignment</h2>

      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        value={form.title}
        onChange={handleChange}
      />

      <label htmlFor="course">Course</label>
      <input
        id="course"
        name="course"
        value={form.course}
        onChange={handleChange}
      />

      <label htmlFor="due">Due date</label>
      <input
        id="due"
        name="due"
        type="date"
        value={form.due}
        onChange={handleChange}
      />

      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">Add assignment</button>
    </form>
  );
}

export default AddAssignmentForm;
