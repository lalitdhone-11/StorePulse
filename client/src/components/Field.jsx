import { useId } from "react";

export default function Field({ label, error, hint, as: Control = "input", children, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={`field ${error ? "has-error" : ""}`}>
      <label htmlFor={id}>{label}</label>
      <Control id={id} aria-invalid={Boolean(error)} aria-describedby={error ? errorId : undefined} {...props}>
        {children}
      </Control>
      {hint && !error && <small className="hint">{hint}</small>}
      {error && (
        <small id={errorId} className="error-text">
          {error}
        </small>
      )}
    </div>
  );
}
