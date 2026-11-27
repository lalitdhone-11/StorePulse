export default function SortableTable({
  columns,
  rows,
  sortBy,
  order,
  onSort,
  onRowClick,
  loading,
  emptyMessage = "Nothing to show yet.",
}) {
  const ariaSort = (col) => {
    if (!col.sortable || col.key !== sortBy) return "none";
    return order === "asc" ? "ascending" : "descending";
  };

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} aria-sort={ariaSort(col)}>
                {col.sortable ? (
                  <button type="button" className="sort-btn" onClick={() => onSort(col.key)}>
                    {col.label}
                    <span className={`sort-arrow ${col.key === sortBy ? "active" : ""}`} aria-hidden="true">
                      {col.key === sortBy ? (order === "asc" ? "▲" : "▼") : "↕"}
                    </span>
                  </button>
                ) : (
                  col.label
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr
              key={row.id}
              className={onRowClick ? "clickable" : undefined}
              onClick={onRowClick ? () => onRowClick(row) : undefined}
            >
              {columns.map((col) => (
                <td key={col.key} data-label={col.label}>
                  {col.render ? col.render(row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {rows.length === 0 && (
        <p className="table-empty">{loading ? "Loading..." : emptyMessage}</p>
      )}
    </div>
  );
}

export function nextSort(current, key) {
  if (current.sortBy === key) {
    return { sortBy: key, order: current.order === "asc" ? "desc" : "asc" };
  }
  return { sortBy: key, order: "asc" };
}
