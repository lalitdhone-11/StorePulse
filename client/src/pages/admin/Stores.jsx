import { useState } from "react";
import { api } from "../../api/client.js";
import Alert from "../../components/Alert.jsx";
import Field from "../../components/Field.jsx";
import Modal from "../../components/Modal.jsx";
import { RatingBadge } from "../../components/StarRating.jsx";
import SortableTable, { nextSort } from "../../components/SortableTable.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import useFetch from "../../hooks/useFetch.js";
import { validateAddress, validateEmail, validateForm, validateName } from "../../utils/validation.js";

export default function AdminStores() {
  const [filters, setFilters] = useState({ name: "", email: "", address: "" });
  const [sort, setSort] = useState({ sortBy: "name", order: "asc" });
  const debounced = useDebounce(filters);

  const { data, loading, error, reload } = useFetch("/admin/stores", { ...debounced, ...sort });
  const [showAdd, setShowAdd] = useState(false);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "address", label: "Address", sortable: true },
    { key: "owner", label: "Owner", render: (s) => s.owner.name },
    { key: "rating", label: "Rating", sortable: true, render: (s) => <RatingBadge value={s.rating} count={s.ratingCount} /> },
  ];

  return (
    <section>
      <div className="page-head">
        <h1 className="page-title">Stores</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd(true)}>
          Add store
        </button>
      </div>

      <div className="filters">
        <Field label="Name" name="name" value={filters.name} onChange={handleFilter} placeholder="Filter by name" />
        <Field label="Email" name="email" value={filters.email} onChange={handleFilter} placeholder="Filter by email" />
        <Field label="Address" name="address" value={filters.address} onChange={handleFilter} placeholder="Filter by address" />
      </div>

      <Alert>{error}</Alert>

      <SortableTable
        columns={columns}
        rows={data?.stores ?? []}
        loading={loading}
        sortBy={sort.sortBy}
        order={sort.order}
        onSort={(key) => setSort(nextSort(sort, key))}
        emptyMessage="No stores match these filters."
      />

      {showAdd && (
        <AddStoreModal
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            setShowAdd(false);
            reload();
          }}
        />
      )}
    </section>
  );
}

function AddStoreModal({ onClose, onCreated }) {

  const { data, loading } = useFetch("/admin/owners/available");
  const owners = data?.owners ?? [];

  const [values, setValues] = useState({ name: "", email: "", address: "", ownerId: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const found = validateForm(values, {
      name: validateName,
      email: validateEmail,
      address: validateAddress,
      ownerId: (v) => (v ? "" : "Choose a store owner"),
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await api.post("/admin/stores", { ...values, ownerId: Number(values.ownerId) });
      onCreated();
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Add store" onClose={onClose}>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <Alert>{serverError}</Alert>
        <Field label="Store name" name="name" value={values.name} onChange={handleChange} error={errors.name} hint="20 to 60 characters" />
        <Field label="Store email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
        <Field as="textarea" rows={2} label="Address" name="address" value={values.address} onChange={handleChange} error={errors.address} />
        <Field as="select" label="Store owner" name="ownerId" value={values.ownerId} onChange={handleChange} error={errors.ownerId} disabled={loading}>
          <option value="">{loading ? "Loading owners..." : "Choose an owner"}</option>
          {owners.map((o) => (
            <option key={o.id} value={o.id}>
              {o.name} ({o.email})
            </option>
          ))}
        </Field>
        {!loading && owners.length === 0 && (
          <p className="muted">
            Every store owner already has a store. Add a user with the Store owner role first, then come back here.
          </p>
        )}
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting || owners.length === 0}>
            {submitting ? "Adding..." : "Add store"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
