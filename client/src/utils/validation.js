export const validateName = (v) =>
  v.trim().length >= 20 && v.trim().length <= 60 ? "" : "Name must be between 20 and 60 characters";

export const validateEmail = (v) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address";

export const validateAddress = (v) => {
  if (!v.trim()) return "Address is required";
  return v.trim().length <= 400 ? "" : "Address must be at most 400 characters";
};

export const validatePassword = (v) => {
  if (v.length < 8 || v.length > 16) return "Password must be 8 to 16 characters";
  if (!/[A-Z]/.test(v)) return "Password needs at least one uppercase letter";
  if (!/[^A-Za-z0-9]/.test(v)) return "Password needs at least one special character";
  return "";
};

export function validateForm(values, rules) {
  const errors = {};
  Object.entries(rules).forEach(([field, rule]) => {
    const message = rule(values[field] ?? "", values);
    if (message) errors[field] = message;
  });
  return errors;
}
