import { useState } from "react";

function CourseCard({ course, onEnrol, onDrop, onRemove }) {
  const [showDetails, setShowDetails] = useState(false);
  const { id, code, title, seats, enrolled } = course;
  const isFull = enrolled >= seats;

  return (
    <li className={isFull ? "card full" : "card"}>
      <h2>{code} — {title}</h2>
      <p>{enrolled} / {seats} enrolled</p>
      <p>
        <button onClick={() => onEnrol(id)} disabled={isFull}>Enrol</button>
        <button onClick={() => onDrop(id)} disabled={enrolled === 0}>Drop</button>
        <button onClick={() => onRemove(id)}>Remove</button>
        <button
          onClick={() => setShowDetails((value) => !value)}
          aria-expanded={showDetails}
        >
          {showDetails ? "Hide details" : "Details"}
        </button>
      </p>
      {showDetails && <p>Seats left: {seats - enrolled}</p>}
    </li>
  );
}

export default CourseCard;
