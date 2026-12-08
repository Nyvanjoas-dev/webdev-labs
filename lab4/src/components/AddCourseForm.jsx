import { useState } from "react";

const EMPTY_FORM = { code: "", title: "", seats: "" };

function AddCourseForm({ onAdd, existingCodes }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState("");

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const code = form.code.trim().toUpperCase();
    const title = form.title.trim();
    const seats = Number(form.seats);

    if (code === "" || title === "") {
      setError("Course code and title are required.");
      return;
    }

    if (!Number.isInteger(seats) || seats <= 0) {
      setError("Seat capacity must be a positive whole number.");
      return;
    }

    if (existingCodes.some((existing) => existing.toUpperCase() === code)) {
      setError("This course already exists.");
      return;
    }

    onAdd({ id: crypto.randomUUID(), code, title, seats, enrolled: 0 });
    setForm(EMPTY_FORM);
    setError("");
  }

  return (
    <form onSubmit={handleSubmit}>
      <h2>Add a course</h2>

      <label htmlFor="code">Code</label>
      <input
        id="code"
        name="code"
        value={form.code}
        onChange={handleChange}
      />

      <label htmlFor="title">Title</label>
      <input
        id="title"
        name="title"
        value={form.title}
        onChange={handleChange}
      />

      <label htmlFor="seats">Seats</label>
      <input
        id="seats"
        name="seats"
        type="number"
        value={form.seats}
        onChange={handleChange}
      />

      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">Add course</button>
    </form>
  );
}

export default AddCourseForm;
