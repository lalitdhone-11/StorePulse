import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Field from "../components/Field.jsx";
import { homePathFor, useAuth } from "../context/AuthContext.jsx";
import { validateAddress, validateEmail, validateForm, validateName, validatePassword } from "../utils/validation.js";

export default function Signup() {
  const { user, signup } = useAuth();
  const navigate = useNavigate();

  const [values, setValues] = useState({ name: "", email: "", address: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={homePathFor(user.role)} replace />;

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
      const created = await signup(values);
      navigate(homePathFor(created.role), { replace: true });
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-page">
      <aside className="auth-aside">
        <div className="brand brand-large">
          <span className="brand-mark" aria-hidden="true" />
          StorePulse
        </div>
        <h1>Your rating helps the next shopper.</h1>
        <p>Create a free account to rate stores and keep track of what you thought of each one.</p>
        <svg className="pulse-line" viewBox="0 0 400 80" aria-hidden="true">
          <polyline points="0,40 90,40 115,40 135,8 160,72 182,24 200,40 400,40" />
        </svg>
      </aside>

      <section className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h2>Create your account</h2>

          <Alert>{serverError}</Alert>

          <Field label="Full name" name="name" autoComplete="name" value={values.name} onChange={handleChange} error={errors.name} hint="20 to 60 characters" />
          <Field label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
          <Field as="textarea" rows={3} label="Address" name="address" autoComplete="street-address" value={values.address} onChange={handleChange} error={errors.address} hint="Up to 400 characters" />
          <Field label="Password" name="password" type="password" autoComplete="new-password" value={values.password} onChange={handleChange} error={errors.password} hint="8 to 16 characters with one uppercase letter and one special character" />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Creating account..." : "Create account"}
          </button>

          <p className="auth-switch">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
