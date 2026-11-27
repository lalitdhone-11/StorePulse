export function getSort(query, allowedFields, defaultField = "name") {
  const sortBy = allowedFields.includes(query.sortBy) ? query.sortBy : defaultField;
  const order = query.order === "desc" ? "desc" : "asc";
  return { sortBy, order };
}

export function containsFilter(value) {
  const text = typeof value === "string" ? value.trim() : "";
  return text ? { contains: text, mode: "insensitive" } : undefined;
}

export function sortInMemory(rows, field, order) {
  const dir = order === "desc" ? -1 : 1;
  return [...rows].sort((a, b) => {
    const x = a[field];
    const y = b[field];
    if (x == null && y == null) return 0;
    if (x == null) return 1;
    if (y == null) return -1;
    return x > y ? dir : x < y ? -dir : 0;
  });
}
