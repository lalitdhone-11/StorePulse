import { useState } from "react";
import { api } from "../../api/client.js";
import Alert from "../../components/Alert.jsx";
import Field from "../../components/Field.jsx";
import { RatingBadge, StarInput } from "../../components/StarRating.jsx";
import SortableTable, { nextSort } from "../../components/SortableTable.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import useFetch from "../../hooks/useFetch.js";

export default function UserStores() {
  const [filters, setFilters] = useState({ name: "", address: "" });
  const [sort, setSort] = useState({ sortBy: "name", order: "asc" });
  const debounced = useDebounce(filters);

  const { data, setData, loading, error } = useFetch("/stores", { ...debounced, ...sort });

  const [savingId, setSavingId] = useState(null);
  const [rateError, setRateError] = useState("");

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  async function handleRate(storeId, value) {
    setRateError("");
    setSavingId(storeId);
    try {
      const result = await api.put(`/ratings/${storeId}`, { value });
      setData((prev) => ({
        ...prev,
        stores: prev.stores.map((s) =>
          s.id === storeId
            ? { ...s, myRating: result.myRating, rating: result.rating, ratingCount: result.ratingCount }
            : s
        ),
      }));
    } catch (err) {
      setRateError(err.message);
    } finally {
      setSavingId(null);
    }
  }

  const columns = [
    { key: "name", label: "Store", sortable: true },
    { key: "address", label: "Address", sortable: true },
    { key: "rating", label: "Overall rating", sortable: true, render: (s) => <RatingBadge value={s.rating} count={s.ratingCount} /> },
    {
      key: "myRating",
      label: "Your rating",
      sortable: true,
      render: (s) => (s.myRating ? `${s.myRating} / 5` : <span className="muted">Not rated</span>),
    },
    {
      key: "action",
      label: "Rate this store",
      render: (s) => (
        <StarInput
          value={s.myRating}
          disabled={savingId === s.id}
          label={`${s.myRating ? "Change" : "Submit"} your rating for ${s.name}`}
          onChange={(value) => handleRate(s.id, value)}
        />
      ),
    },
  ];

  return (
    <section>
      <h1 className="page-title">Stores</h1>

      <div className="filters">
        <Field label="Store name" name="name" value={filters.name} onChange={handleFilter} placeholder="Search by name" />
        <Field label="Address" name="address" value={filters.address} onChange={handleFilter} placeholder="Search by address" />
      </div>

      <Alert>{error || rateError}</Alert>

      <SortableTable
        columns={columns}
        rows={data?.stores ?? []}
        loading={loading}
        sortBy={sort.sortBy}
        order={sort.order}
        onSort={(key) => setSort(nextSort(sort, key))}
        emptyMessage="No stores match your search."
      />
    </section>
  );
}
