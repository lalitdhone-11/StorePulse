import { useState } from "react";
import { api } from "../api/client.js";
import Alert from "../components/Alert.jsx";
import Field from "../components/Field.jsx";
import { validateForm, validatePassword } from "../utils/validation.js";

export default function ChangePassword() {
  const empty = { currentPassword: "", newPassword: "", confirmPassword: "" };
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");
    setSuccess("");

    const found = validateForm(values, {
      currentPassword: (v) => (v ? "" : "Enter your current password"),
      newPassword: validatePassword,
      confirmPassword: (v, all) => (v === all.newPassword ? "" : "Passwords do not match"),
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await api.put("/auth/password", {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      setSuccess("Password updated.");
      setValues(empty);
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="narrow">
      <h1 className="page-title">Change password</h1>
      <form className="panel form-stack" onSubmit={handleSubmit} noValidate>
        <Alert>{serverError}</Alert>
        <Alert tone="success">{success}</Alert>

        <Field label="Current password" name="currentPassword" type="password" autoComplete="current-password" value={values.currentPassword} onChange={handleChange} error={errors.currentPassword} />
        <Field label="New password" name="newPassword" type="password" autoComplete="new-password" value={values.newPassword} onChange={handleChange} error={errors.newPassword} hint="8 to 16 characters with one uppercase letter and one special character" />
        <Field label="Confirm new password" name="confirmPassword" type="password" autoComplete="new-password" value={values.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? "Saving..." : "Update password"}
        </button>
      </form>
    </section>
  );
}
