import api from "./api";

/**
 * What it does: Provides the frontend API helper for get course feedback.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function getCourseFeedback(courseId) {
  try {
    const res = await api.get(`/api/feedback/course/${courseId}`);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to load feedback" };
  }
}

/**
 * What it does: Provides the frontend API helper for submit feedback.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function submitFeedback(courseId, rating, comment) {
  try {
    const res = await api.post("/api/feedback", { courseId, rating, comment });
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to submit feedback" };
  }
}

export const feedbackService = {
  getCourseFeedback,
  submitFeedback,
};
