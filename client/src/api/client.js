const BASE_URL = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "storepulse_token";

export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

function toQueryString(params = {}) {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") search.set(key, value);
  });
  const text = search.toString();
  return text ? `?${text}` : "";
}

async function request(method, path, { body, params } = {}) {
  const token = tokenStore.get();

  let response;
  try {
    response = await fetch(`${BASE_URL}/api${path}${toQueryString(params)}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Check that the API is running.");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {

    if (response.status === 401 && !path.startsWith("/auth/login")) onUnauthorized();
    throw new Error(data.message || "Request failed");
  }
  return data;
}

export const api = {
  get: (path, params) => request("GET", path, { params }),
  post: (path, body) => request("POST", path, { body }),
  put: (path, body) => request("PUT", path, { body }),
};
