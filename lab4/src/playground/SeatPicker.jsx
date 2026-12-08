import { useState } from "react";

// Exercise 3 — objects in state, fixed with spread and the updater form.
function SeatPicker() {
  const [course, setCourse] = useState({ code: "CS210", seats: 40, enrolled: 38 });

  function enrol() {
    setCourse((prev) =>
      prev.enrolled < prev.seats
        ? { ...prev, enrolled: prev.enrolled + 1 }
        : prev
    );
  }

  function drop() {
    setCourse((prev) =>
      prev.enrolled > 0 ? { ...prev, enrolled: prev.enrolled - 1 } : prev
    );
  }

  return (
    <p>
      {course.code}: {course.enrolled} / {course.seats}{" "}
      <button onClick={enrol}>Enrol</button>
      <button onClick={drop}>Drop</button>
    </p>
  );
}

export default SeatPicker;
