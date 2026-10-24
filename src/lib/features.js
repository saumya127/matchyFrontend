// Set VITE_RESUME_TOOLS_IN_DEVELOPMENT=true to replace the resume and API key pages with an "in development" notice.
// Vite reads it at build time, so restart `npm run dev` (or rebuild) after changing it.
export const resumeToolsInDevelopment = import.meta.env.VITE_RESUME_TOOLS_IN_DEVELOPMENT === "true";
