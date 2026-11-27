import { useState } from "react";
import Alert from "../../components/Alert.jsx";
import SortableTable, { nextSort } from "../../components/SortableTable.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function OwnerDashboard() {
  const [sort, setSort] = useState({ sortBy: "updatedAt", order: "desc" });
  const { data, loading, error } = useFetch("/owner/dashboard", sort);

  const columns = [
    { key: "name", label: "User", sortable: true, render: (r) => r.user.name },
    { key: "email", label: "Email", sortable: true, render: (r) => r.user.email },
    { key: "value", label: "Rating", sortable: true, render: (r) => `${r.value} / 5` },
    { key: "updatedAt", label: "Last updated", sortable: true, render: (r) => new Date(r.updatedAt).toLocaleDateString() },
  ];

  const store = data?.store;

  return (
    <section>
      <h1 className="page-title">My store</h1>
      <Alert>{error}</Alert>

      {!loading && data && !store && (
        <p className="panel muted">An administrator has not linked a store to your account yet.</p>
      )}

      {store && (
        <>
          <div className="owner-summary">
            <div>
              <h2>{store.name}</h2>
              <p className="muted">{store.address}</p>
            </div>
            <div className="average">
              <span className="average-value">{data.averageRating != null ? data.averageRating.toFixed(1) : "-"}</span>
              <span className="stat-label">average rating</span>
              <span className="muted">{data.ratingCount} {data.ratingCount === 1 ? "rating" : "ratings"}</span>
            </div>
          </div>

          <h2 className="section-title">Who rated your store</h2>
          <SortableTable
            columns={columns}
            rows={data.ratings}
            loading={loading}
            sortBy={sort.sortBy}
            order={sort.order}
            onSort={(key) => setSort(nextSort(sort, key))}
            emptyMessage="No one has rated your store yet."
          />
        </>
      )}
    </section>
  );
}
