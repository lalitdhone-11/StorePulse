import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import Alert from "../components/Alert.jsx";
import Field from "../components/Field.jsx";
import { homePathFor, useAuth } from "../context/AuthContext.jsx";
import { validateEmail, validateForm } from "../utils/validation.js";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to={homePathFor(user.role)} replace />;

  const handleChange = (e) => setValues({ ...values, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError("");

    const found = validateForm(values, {
      email: validateEmail,
      password: (v) => (v ? "" : "Password is required"),
    });
    setErrors(found);
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      const loggedIn = await login(values.email, values.password);

      navigate(location.state?.from?.pathname || homePathFor(loggedIn.role), { replace: true });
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
        <h1>See how your neighbourhood rates its stores.</h1>
        <p>Browse local stores, leave a rating from 1 to 5, and change it whenever your opinion does.</p>
        <svg className="pulse-line" viewBox="0 0 400 80" aria-hidden="true">
          <polyline points="0,40 90,40 115,40 135,8 160,72 182,24 200,40 400,40" />
        </svg>
      </aside>

      <section className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <h2>Log in</h2>
          <p className="muted">Admins, store owners and members all sign in here.</p>

          <Alert>{serverError}</Alert>

          <Field label="Email" name="email" type="email" autoComplete="email" value={values.email} onChange={handleChange} error={errors.email} />
          <Field label="Password" name="password" type="password" autoComplete="current-password" value={values.password} onChange={handleChange} error={errors.password} />

          <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
            {submitting ? "Logging in..." : "Log in"}
          </button>

          <p className="auth-switch">
            New here? <Link to="/signup">Create an account</Link>
          </p>
        </form>
      </section>
    </div>
  );
}
