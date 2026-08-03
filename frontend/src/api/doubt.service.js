import api from "./api";

/**
 * What it does: Provides the frontend API helper for get course doubts.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function getCourseDoubts(courseId) {
  try {
    const res = await api.get(`/api/doubts/course/${courseId}`);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to load doubts" };
  }
}

/**
 * What it does: Provides the frontend API helper for create doubt.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function createDoubt(courseId, question) {
  try {
    const res = await api.post("/api/doubts", { courseId, question });
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to post doubt" };
  }
}

/**
 * What it does: Provides the frontend API helper for reply to doubt.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function replyToDoubt(id, answer) {
  try {
    const res = await api.post(`/api/doubts/${id}/reply`, { answer });
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to reply to doubt" };
  }
}

export const doubtService = {
  getCourseDoubts,
  createDoubt,
  replyToDoubt,
};
