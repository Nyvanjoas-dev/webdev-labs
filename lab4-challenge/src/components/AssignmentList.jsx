import AssignmentItem from "./AssignmentItem.jsx";

function AssignmentList({ assignments, total, onToggle, onRemove }) {
  if (total === 0) {
    return <p>No assignments yet. Add one with the form below.</p>;
  }

  if (assignments.length === 0) {
    return <p>No assignments match your filters.</p>;
  }

  return (
    <ul className="assignments">
      {assignments.map((assignment) => (
        <AssignmentItem
          key={assignment.id}
          assignment={assignment}
          onToggle={onToggle}
          onRemove={onRemove}
        />
      ))}
    </ul>
  );
}

export default AssignmentList;
