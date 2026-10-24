import { getAccessToken } from "./auth.js";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export async function submitIssueReport({ name, email, description }) {
  const response = await fetch(`${API_BASE_URL}/api/issue-reports`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(getAccessToken() ? { authorization: `Bearer ${getAccessToken()}` } : {}),
    },
    body: JSON.stringify({ name, email, description }),
  });
  const body = await response.json();
  if (!response.ok) throw new Error(body?.error || "Unable to submit the issue report.");
  return body;
}
