const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

let pageView;

// Counts one view per page load. The promise is shared so StrictMode's double effects and remounts don't count twice.
export function recordPageView() {
  pageView ??= fetch(`${API_BASE_URL}/api/stats/page-views`, { method: "POST" })
    .then(async (response) => {
      const body = await response.json();
      if (!response.ok) throw new Error(body?.error || "Unable to record the page view.");
      return body.count;
    });
  return pageView;
}
