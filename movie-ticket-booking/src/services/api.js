const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8081/api"
).replace(/\/$/, "");

export async function apiRequest(endpoint, options = {}) {
  const token = sessionStorage.getItem("adminToken");
  const headers = { Accept: "application/json", ...options.headers };

  if (options.body && !(typeof FormData !== "undefined" && options.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (token) headers.Authorization = `Bearer ${token}`;

  const path = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  const response = await fetch(`${API_BASE_URL}${path}`, { ...options, headers });
  const raw = await response.text();
  let data = null;
  if (raw) {
    try { data = JSON.parse(raw); } catch { data = raw; }
  }

  if (!response.ok) {
    const message = typeof data === "string"
      ? data
      : data?.detail || data?.message || data?.error || `Request failed (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

export { API_BASE_URL };
