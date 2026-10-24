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
  if (!response.ok) throw new Error(body?.error || "Unable to complete the LLM request.");
  return body;
}

export function getLlmProviders() {
  return request("/api/llm/providers");
}

export function saveLlmCredential(provider, apiKey, model, label) {
  return request(`/api/llm/credentials/${provider}`, {
    method: "PUT",
    body: JSON.stringify({ apiKey, model, label }),
  });
}

export function deleteLlmCredential(provider, credentialId) {
  return request(`/api/llm/credentials/${provider}/${credentialId}`, { method: "DELETE" });
}

export function getProviderModels(provider, apiKey) {
  return request(`/api/llm/providers/${provider}/models`, {
    method: "POST",
    body: JSON.stringify({ apiKey }),
  });
}

export function callLlm({ provider, model, credentialId, jobId, resumeContent, fileType = "tex", manualJobDescription }) {
  return request("/api/llm/chat", {
    method: "POST",
    body: JSON.stringify({
      provider,
      model,
      credentialId,
      jobId,
      resumeContent,
      fileType,
      ...(manualJobDescription?.trim() ? { manualJobDescription: manualJobDescription.trim() } : {}),
    }),
  });
}
