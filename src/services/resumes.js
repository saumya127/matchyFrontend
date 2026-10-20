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
  if (!response.ok) throw new Error(body?.error || "Unable to complete the resume request.");
  return body;
}

export function getResumes() {
  return request("/api/resumes");
}

export function uploadResume(name, content) {
  return request("/api/resumes", {
    method: "POST",
    body: JSON.stringify({ name, content }),
  });
}

export function getResumeContent(resumeId) {
  return request(`/api/resumes/${resumeId}`);
}

export async function compileResume(content) {
  const response = await fetch(`${API_BASE_URL}/api/resumes/compile`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${getAccessToken()}`,
    },
    body: JSON.stringify({ latex: content }),
  });
  if (!response.ok) throw new Error(await response.text() || "Unable to compile the resume.");
  return response.blob();
}

export function updateResume(resumeId, name, content) {
  return request(`/api/resumes/${resumeId}`, {
    method: "PUT",
    body: JSON.stringify({ name, content }),
  });
}

export function deleteResume(resumeId) {
  return request(`/api/resumes/${resumeId}`, { method: "DELETE" });
}
