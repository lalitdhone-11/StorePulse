import { useState } from "react";
import { api } from "../../api/client.js";
import Alert from "../../components/Alert.jsx";
import Field from "../../components/Field.jsx";
import Modal from "../../components/Modal.jsx";
import { RatingBadge } from "../../components/StarRating.jsx";
import SortableTable, { nextSort } from "../../components/SortableTable.jsx";
import useDebounce from "../../hooks/useDebounce.js";
import useFetch from "../../hooks/useFetch.js";
import { validateAddress, validateEmail, validateForm, validateName, validatePassword } from "../../utils/validation.js";

const ROLE_LABEL = { ADMIN: "Admin", USER: "Normal user", OWNER: "Store owner" };

export default function AdminUsers() {

  const [filters, setFilters] = useState({ name: "", email: "", address: "", role: "" });
  const [sort, setSort] = useState({ sortBy: "name", order: "asc" });
  const debounced = useDebounce(filters);

  const { data, loading, error, reload } = useFetch("/admin/users", { ...debounced, ...sort });

  const [showAdd, setShowAdd] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const handleFilter = (e) => setFilters({ ...filters, [e.target.name]: e.target.value });

  const columns = [
    { key: "name", label: "Name", sortable: true },
    { key: "email", label: "Email", sortable: true },
    { key: "address", label: "Address", sortable: true },
    { key: "role", label: "Role", sortable: true, render: (u) => ROLE_LABEL[u.role] },

    { key: "rating", label: "Rating", render: (u) => (u.role === "OWNER" ? <RatingBadge value={u.rating} /> : <span className="muted">-</span>) },
  ];

  return (
    <section>
      <div className="page-head">
        <h1 className="page-title">Users</h1>
        <button type="button" className="btn btn-primary" onClick={() => setShowAdd(true)}>
          Add user
        </button>
      </div>

      <div className="filters">
        <Field label="Name" name="name" value={filters.name} onChange={handleFilter} placeholder="Filter by name" />
        <Field label="Email" name="email" value={filters.email} onChange={handleFilter} placeholder="Filter by email" />
        <Field label="Address" name="address" value={filters.address} onChange={handleFilter} placeholder="Filter by address" />
        <Field as="select" label="Role" name="role" value={filters.role} onChange={handleFilter}>
          <option value="">All roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">Normal user</option>
          <option value="OWNER">Store owner</option>
        </Field>
      </div>

      <Alert>{error}</Alert>

      <SortableTable
        columns={columns}
        rows={data?.users ?? []}
        loading={loading}
        sortBy={sort.sortBy}
        order={sort.order}
        onSort={(key) => setSort(nextSort(sort, key))}
        onRowClick={(u) => setSelectedId(u.id)}
        emptyMessage="No users match these filters."
      />

      {showAdd && (
        <AddUserModal
          onClose={() => setShowAdd(false)}
          onCreated={() => {
            setShowAdd(false);
            reload();
          }}
        />
      )}
      {selectedId && <UserDetailModal id={selectedId} onClose={() => setSelectedId(null)} />}
    </section>
  );
}

function AddUserModal({ onClose, onCreated }) {
  const [values, setValues] = useState({ name: "", email: "", address: "", password: "", role: "USER" });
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
      password: validatePassword,
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await api.post("/admin/users", values);
      onCreated();
    } catch (err) {
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <Modal title="Add user" onClose={onClose}>
      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <Alert>{serverError}</Alert>
        <Field label="Name" name="name" value={values.name} onChange={handleChange} error={errors.name} hint="20 to 60 characters" />
        <Field label="Email" name="email" type="email" value={values.email} onChange={handleChange} error={errors.email} />
        <Field as="textarea" rows={2} label="Address" name="address" value={values.address} onChange={handleChange} error={errors.address} />
        <Field label="Password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={handleChange} error={errors.password} hint="8 to 16 characters, one uppercase, one special" />
        <Field as="select" label="Role" name="role" value={values.role} onChange={handleChange}>
          <option value="USER">Normal user</option>
          <option value="OWNER">Store owner</option>
          <option value="ADMIN">Admin</option>
        </Field>
        <div className="form-actions">
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? "Adding..." : "Add user"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function UserDetailModal({ id, onClose }) {
  const { data, loading, error } = useFetch(`/admin/users/${id}`);
  const user = data?.user;

  return (
    <Modal title="User details" onClose={onClose}>
      <Alert>{error}</Alert>
      {loading && <p className="muted">Loading...</p>}
      {user && (
        <dl className="details">
          <dt>Name</dt>
          <dd>{user.name}</dd>
          <dt>Email</dt>
          <dd>{user.email}</dd>
          <dt>Address</dt>
          <dd>{user.address}</dd>
          <dt>Role</dt>
          <dd>{ROLE_LABEL[user.role]}</dd>
          {user.role === "OWNER" && (
            <>
              <dt>Store</dt>
              <dd>{user.store ? user.store.name : <span className="muted">No store linked yet</span>}</dd>
              <dt>Store rating</dt>
              <dd>
                <RatingBadge value={user.rating} count={user.ratingCount} />
              </dd>
            </>
          )}
        </dl>
      )}
    </Modal>
  );
}
