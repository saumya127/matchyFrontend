import { getAccessToken } from "./auth.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function getJobs(page = 1, limit = 10) {
  const response = await fetch(`${API_BASE_URL}/api/jobs?page=${page}&limit=${limit}&jobType=FullTime`, {
    headers: {
      authorization: `Bearer ${getAccessToken()}`,
    },
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body?.error || "Unable to load jobs.");
  return body;
}
