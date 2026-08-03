import api from "./api";

/**
 * What it does: Provides the frontend API helper for get enrollments.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function getEnrollments(userId) {
  if (!userId) {
    return { success: false, error: "Please sign in to view enrollments" };
  }

  try {
    const { data } = await api.get(`/api/learning/${userId}`);
    return { success: true, data };
  } catch (error) {
    console.error("Error fetching enrollments:", error);
    return { success: false, error: "Could not fetch enrollments" };
  }
}

/**
 * What it does: Provides the frontend API helper for enroll course.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function enrollCourse(userId, courseId) {
  if (!userId || !courseId) {
    return { success: false, error: "Valid user and course are required" };
  }

  try {
    const { data } = await api.post("/api/learning", { userId, courseId });
    return { success: true, data };
  } catch (error) {
    console.error("Enrollment error:", error);
    const errMsg = error?.response?.data?.error || "Could not enroll in course";
    return { success: false, error: errMsg };
  }
}

/**
 * What it does: Provides the frontend API helper for unenroll course.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function unenrollCourse(userId, courseId) {
  if (!userId || !courseId) {
    return { success: false, error: "Valid user and course are required" };
  }

  try {
    const { data } = await api.delete(`/api/learning/${userId}/courses/${courseId}`);
    return { success: true, data };
  } catch (error) {
    console.error("Unenrollment error:", error);
    const errMsg = error?.response?.data?.error || "Could not unenroll from course";
    return { success: false, error: errMsg };
  }
}

export const learningService = {
  getEnrollments,
  enrollCourse,
  unenrollCourse,
};
