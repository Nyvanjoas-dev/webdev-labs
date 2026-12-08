import { formatDate, isOverdue } from "../date.js";

function AssignmentItem({ assignment, onToggle, onRemove }) {
  const { id, title, course, due, done } = assignment;
  const overdue = isOverdue(assignment);

  return (
    <li
      className={[
        "assignment",
        done ? "done" : "",
        overdue ? "overdue" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <h2>
        {title}
        {overdue && <span className="badge">Overdue</span>}
      </h2>
      <p>
        {course} · due {formatDate(due)} · {done ? "Done" : "Pending"}
      </p>
      <p>
        <button type="button" onClick={() => onToggle(id)}>
          {done ? "Mark pending" : "Mark done"}
        </button>
        <button type="button" onClick={() => onRemove(id)}>
          Delete
        </button>
      </p>
    </li>
  );
}

export default AssignmentItem;
