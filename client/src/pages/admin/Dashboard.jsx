import { Link } from "react-router-dom";
import Alert from "../../components/Alert.jsx";
import useFetch from "../../hooks/useFetch.js";

export default function AdminDashboard() {
  const { data, loading, error } = useFetch("/admin/dashboard");

  const stats = [
    { label: "Total users", value: data?.totalUsers, to: "/admin/users" },
    { label: "Total stores", value: data?.totalStores, to: "/admin/stores" },
    { label: "Ratings submitted", value: data?.totalRatings },
  ];

  return (
    <section>
      <h1 className="page-title">Dashboard</h1>
      <Alert>{error}</Alert>

      <div className="stat-row">
        {stats.map((s) => (
          <div className="stat" key={s.label}>
            <span className="stat-value">{loading ? "..." : (s.value ?? "-")}</span>
            <span className="stat-label">{s.label}</span>
            {s.to && (
              <Link to={s.to} className="stat-link">
                View list
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
