import { getAccessToken } from "./auth.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${getAccessToken()}`,
      ...options.headers,
    },
  });
  const body = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(body?.error || "Unable to complete the jobs request.");
  return body;
}

export function getJobs({ page = 1, limit = 10, jobType, category } = {}) {
  const query = new URLSearchParams({ page: String(page), limit: String(limit) });
  if (jobType) query.set("jobType", jobType);
  if (category) query.set("category", category);
  return request(`/api/jobs?${query}`);
}

export function getJobCategories() {
  return request("/api/jobs/categories");
}

export function syncAdminJobs(secret) {
  return request("/api/admin/jobs/sync", {
    method: "POST",
    headers: { "x-admin-sync-secret": secret },
  });
}
