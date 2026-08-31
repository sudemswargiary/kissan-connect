// js/api.js
// Small wrapper around fetch() so every page talks to the backend
// the same way. Since the backend also serves this frontend folder,
// a relative path like "/api/..." always works (no CORS issues).

const API_BASE = "/api";

async function apiRequest(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Request failed: ${path}`);
  }
  return json;
}

// For file uploads (e.g. produce photos) we send FormData instead of JSON.
// The browser sets its own multipart Content-Type header (with the boundary),
// so we must NOT set "Content-Type: application/json" for these requests.
async function apiRequestForm(path, formData, method = "POST") {
  const res = await fetch(`${API_BASE}${path}`, { method, body: formData });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.success === false) {
    throw new Error(json.message || `Request failed: ${path}`);
  }
  return json;
}

const api = {
  get: (path) => apiRequest(path),
  post: (path, body) => apiRequest(path, { method: "POST", body: JSON.stringify(body) }),
  postForm: (path, formData, method = "POST") => apiRequestForm(path, formData, method),
  patch: (path, body) => apiRequest(path, { method: "PATCH", body: JSON.stringify(body) }),
};
