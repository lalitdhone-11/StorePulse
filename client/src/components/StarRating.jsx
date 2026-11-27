import { useState } from "react";

export function RatingBadge({ value, count }) {
  if (value == null) return <span className="muted">No ratings yet</span>;
  return (
    <span className="rating-badge" title={count != null ? `${count} rating${count === 1 ? "" : "s"}` : undefined}>
      <span className="star-filled" aria-hidden="true">★</span> {value.toFixed(1)}
      {count != null && <span className="muted"> ({count})</span>}
    </span>
  );
}

export function StarInput({ value, onChange, disabled, label }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value || 0;

  return (
    <div className="star-input" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? "" : "s"}`}
          disabled={disabled}
          className={`star-btn ${n <= shown ? "on" : ""}`}
          onMouseEnter={() => setHover(n)}
          onFocus={() => setHover(n)}
          onBlur={() => setHover(0)}
          onClick={() => onChange(n)}
        >
          ★
        </button>
      ))}
    </div>
  );
}
