// Updated service with edit video support
import api from "./api";

/**
 * What it does: Provides the frontend API helper for get videos.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function getVideos(courseId) {
  try {
    const { data } = await api.get(`/api/course-videos/${courseId}`);
    return { success: true, data };
  } catch (error) {
    console.error("Error fetching videos:", error);
    return { success: false, data: [] };
  }
}

/**
 * What it does: Provides the frontend API helper for add video.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function addVideo(payload) {
  try {
    const { data } = await api.post("/api/course-videos", payload);
    return { success: true, data };
  } catch (error) {
    console.error("Error adding video:", error);
    return { success: false, error: "Could not add video" };
  }
}

// New: update an existing video (edit)
/**
 * What it does: Provides the frontend API helper for update video.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function updateVideo(id, payload) {
  try {
    const { data } = await api.put(`/api/course-videos/${id}`, payload);
    return { success: true, data };
  } catch (error) {
    console.error("Error updating video:", error);
    // Try to extract server error message
    const errMsg = error?.response?.data?.error || "Could not update video";
    return { success: false, error: errMsg };
  }
}

/**
 * What it does: Provides the frontend API helper for delete video.
 * How it works: It calls the configured Axios client, returns a consistent success/data
 * or success/error object, and lets React screens handle display and navigation
 * decisions.
 */
async function deleteVideo(id) {
  try {
    await api.delete(`/api/course-videos/${id}`);
    return { success: true };
  } catch (error) {
    return { success: false };
  }
}

export const courseVideoService = { getVideos, addVideo, updateVideo, deleteVideo };
