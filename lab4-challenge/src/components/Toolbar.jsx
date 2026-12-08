function Toolbar({
  query,
  onQueryChange,
  onlyPending,
  onOnlyPendingChange,
  total,
  pending,
  overdue,
}) {
  return (
    <>
      <p>
        {total} assignments · {pending} pending · {overdue} overdue
      </p>

      <div className="toolbar">
        <label htmlFor="search">
          Search
          <input
            id="search"
            type="search"
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            placeholder="Title or course"
          />
        </label>

        <label className="inline" htmlFor="only-pending">
          <input
            id="only-pending"
            type="checkbox"
            checked={onlyPending}
            onChange={(event) => onOnlyPendingChange(event.target.checked)}
          />
          Only pending
        </label>
      </div>
    </>
  );
}

export default Toolbar;
