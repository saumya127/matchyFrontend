const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";
const ACCESS_TOKEN_KEY = "platform_access_token";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: { "content-type": "application/json", ...options.headers },
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.error || "Something went wrong.");
  return body;
}

export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function saveAccessToken(token) {
  localStorage.setItem(ACCESS_TOKEN_KEY, token);
}

export function clearAccessToken() {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
}

export function startGoogleLogin() {
  window.location.assign(`${API_BASE_URL}/api/auth/google`);
}

export async function login(email, password) {
  const body = await request("/api/auth/email", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  saveAccessToken(body.accessToken);
  return body.user;
}

export async function register(email, password, name) {
  const body = await request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify({ email, password, name }),
  });
  saveAccessToken(body.accessToken);
  return body.user;
}

export async function refresh() {
  const body = await request("/api/auth/refresh", { method: "POST" });
  saveAccessToken(body.accessToken);
  return body.user;
}

export async function logout() {
  await request("/api/auth/logout", { method: "POST" });
  clearAccessToken();
}
