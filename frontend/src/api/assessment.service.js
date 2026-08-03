import api from "./api";

/**
 * What it does: Provides the frontend API helper for get questions.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function getQuestions(courseId) {
  try {
    const res = await api.get(`/api/assessments/course/${courseId}`);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to load questions" };
  }
}

/**
 * What it does: Provides the frontend API helper for submit assessment.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function submitAssessment(courseId, answers) {
  try {
    const res = await api.post("/api/assessments/submit", { courseId, answers });
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Submission failed" };
  }
}

/**
 * What it does: Provides the frontend API helper for get status.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function getStatus(courseId) {
  try {
    const res = await api.get(`/api/assessments/status/${courseId}`);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to load status" };
  }
}

/**
 * What it does: Provides the frontend API helper for add question.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function addQuestion(questionData) {
  try {
    const res = await api.post("/api/assessments/questions", questionData);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to add question" };
  }
}

/**
 * What it does: Provides the frontend API helper for delete question.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function deleteQuestion(id) {
  try {
    const res = await api.delete(`/api/assessments/questions/${id}`);
    return { success: true, data: res.data };
  } catch (err) {
    return { success: false, error: err.response?.data?.error || "Failed to delete question" };
  }
}

export const assessmentService = {
  getQuestions,
  submitAssessment,
  getStatus,
  addQuestion,
  deleteQuestion,
};
