// The access token lives in module scope: memory only, never localStorage.
let accessToken = null;

// At most one refresh request in flight, shared by every caller.
let refreshPromise = null;

export function setToken(token) {
  accessToken = token;
}

export function getToken() {
  return accessToken;
}

async function request(path, { method = "GET", body } = {}) {
  return fetch(path, {
    method,
    headers: {
      ...(body ? { "Content-Type": "application/json" } : {}),
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
}

async function performRefresh() {
  try {
    const res = await fetch("/api/auth/refresh", { method: "POST" });
    if (!res.ok) {
      accessToken = null;
      return null;
    }
    const data = await res.json();
    accessToken = data.token;
    return data;
  } catch {
    accessToken = null;
    return null;
  }
}

// Refresh tokens are single-use: two concurrent refreshes would make the
// second one fail (and log the user out). React StrictMode runs the startup
// effect twice in development, so the requests must be shared.
function refresh() {
  if (!refreshPromise) {
    refreshPromise = performRefresh().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

// Called once on startup: the httpOnly cookie proves the session to the server.
// Resolves to `{ token, user }`, or `null` when nobody is logged in.
export function restoreSession() {
  return refresh();
}

// Login, register and refresh answer 401 on their own terms; refreshing would
// not help (and would recurse for /refresh itself).
function mayRefresh(path) {
  return (
    path !== "/api/auth/login" &&
    path !== "/api/auth/register" &&
    path !== "/api/auth/refresh"
  );
}

export async function api(path, { method = "GET", body } = {}) {
  let res = await request(path, { method, body });

  // An expired access token answers 401: refresh once, then retry the request.
  if (res.status === 401 && mayRefresh(path) && (await refresh())) {
    res = await request(path, { method, body });
  }

  if (res.status === 204) return null;

  const data = await res.json();
  if (!res.ok) {
    const error = new Error(data.error?.message ?? "Request failed.");
    error.status = res.status; // lets components react to 401
    error.data = data; // keeps error.details for the form fields
    throw error;
  }
  return data;
}
