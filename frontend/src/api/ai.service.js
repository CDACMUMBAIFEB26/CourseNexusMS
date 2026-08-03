import api from "./api";

/**
 * What it does: Provides the frontend API helper for ask ai.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function askAi(courseId, question) {
  try {
    const res = await api.post("/api/ai/ask", { courseId, question });
    return { success: true, response: res.data.response };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "AI query failed" };
  }
}

export const aiService = {
  askAi,
};
