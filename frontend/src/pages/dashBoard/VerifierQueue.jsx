import React, { useState, useEffect } from "react";
import { adminService } from "../../api/admin.service";
import { courseVideoService } from "../../api/courseVideo.service";
import { message, Modal } from "antd";
import { ListVideo, PlayCircle, ShieldCheck, ShieldAlert } from "lucide-react";
import defaultCourseImage from "../../assets/images/c1.jpg";

/**
 * What it does: Handles the get you tube embed url workflow used by this screen or
 * service.
 * How it works: It validates the current inputs or state, calls the needed service or
 * browser API, then updates React state so the UI reflects the result.
 */
const getYouTubeEmbedUrl = (url) => {
  if (!url) return "";
  const startMatch = url.match(/[?&](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?|\?t=(\d+)/);
  const startSeconds = startMatch
    ? (Number(startMatch[1] || 0) * 3600) + (Number(startMatch[2] || 0) * 60) + Number(startMatch[3] || startMatch[4] || 0)
    : 0;
  const startParam = startSeconds > 0 ? `&start=${startSeconds}` : "";
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=0&rel=0${startParam}`;
  const embedMatch = url.match(/youtube\.com\/embed\/([^?&]+)/);
  if (embedMatch) return `https://www.youtube.com/embed/${embedMatch[1]}?autoplay=0&rel=0${startParam}`;
  const longMatch = url.match(/[?&]v=([^&]+)/);
  if (longMatch) return `https://www.youtube.com/embed/${longMatch[1]}?autoplay=0&rel=0${startParam}`;
  return url;
};

/**
 * What it does: Renders the VerifierQueue React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function VerifierQueue() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectNotes, setRejectNotes] = useState("");
  const [previewModal, setPreviewModal] = useState({
    isOpen: false,
    course: null,
    videos: [],
    activeVideo: null,
    loading: false,
  });

  useEffect(() => {
    fetchPendingCourses();
  }, []);

  /**
   * What it does: Handles the fetch pending courses workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const fetchPendingCourses = async () => {
    setLoading(true);
    try {
      const res = await adminService.getAllCourses();
      if (res.success) {
        // Filter for PendingVerification
        const pending = res.data.filter((c) => c.status === "PendingVerification");
        setCourses(pending);
      }
    } catch {
      message.error("Failed to load auditing queue");
    } finally {
      setLoading(false);
    }
  };

  /**
   * What it does: Handles the handle approve workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleApprove = async (courseId) => {
    try {
      const res = await adminService.updateCourseStatus(courseId, "Approved", "Approved by verifier");
      if (res.success) {
        message.success("Course approved successfully! It is now live.");
        fetchPendingCourses();
      } else {
        message.error(res.error);
      }
    } catch {
      message.error("Error approving course");
    }
  };

  /**
   * What it does: Handles the handle reject submit workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleRejectSubmit = async (courseId) => {
    if (!rejectNotes.trim()) {
      message.warning("Please provide a reason for rejecting this course.");
      return;
    }

    try {
      const res = await adminService.updateCourseStatus(courseId, "Rejected", rejectNotes);
      if (res.success) {
        message.success("Course rejected and feedback sent to instructor.");
        setRejectingId(null);
        setRejectNotes("");
        fetchPendingCourses();
      } else {
        message.error(res.error);
      }
    } catch {
      message.error("Error rejecting course");
    }
  };

  /**
   * What it does: Encapsulates the open preview modal behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const openPreviewModal = async (course) => {
    const previewVideo = course.y_link
      ? {
          id: "preview",
          title: "Preview Lecture",
          videoUrl: course.y_link,
          orderIndex: 0,
        }
      : null;

    setPreviewModal({
      isOpen: true,
      course,
      videos: [],
      activeVideo: previewVideo,
      loading: true,
    });

    const res = await courseVideoService.getVideos(course.course_id);
    const playlist = res.success ? res.data : [];
    setPreviewModal((prev) => ({
      ...prev,
      videos: playlist,
      activeVideo: previewVideo || playlist[0] || null,
      loading: false,
    }));
  };

  /**
   * What it does: Encapsulates the close preview modal behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const closePreviewModal = () => {
    setPreviewModal({
      isOpen: false,
      course: null,
      videos: [],
      activeVideo: null,
      loading: false,
    });
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-br from-amber-50 to-orange-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <ShieldCheck className="w-8 h-8 text-amber-600" />
            Quality Control Audit Queue
          </h1>
          <p className="text-gray-600">Review newly created courses and verify curriculum quality before going live</p>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-amber-200 border-t-amber-600"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading audit pipeline...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mb-6 border border-emerald-100">
                <ShieldCheck className="w-12 h-12" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">Queue is clear!</h3>
              <p className="text-gray-500 max-w-md">
                All submitted courses have been verified. There are no courses pending audits at this time.
              </p>
            </div>
          ) : (
            <div className="grid gap-6">
              {courses.map((course) => (
                <div
                  key={course.course_id}
                  className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col lg:flex-row gap-6 items-start hover:border-amber-200 transition"
                >
                  {/* Thumbnail Preview */}
                  <div className="w-full lg:w-72 aspect-video bg-slate-100 rounded-xl overflow-hidden shrink-0 relative border border-slate-200">
                    <img
                      src={course.p_link || defaultCourseImage}
                      alt={course.course_name}
                      onError={(e) => {
                        e.currentTarget.src = defaultCourseImage;
                      }}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-3 left-3 bg-amber-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wide">
                      Pending Audit
                    </span>
                  </div>

                  {/* Core details */}
                  <div className="flex-1 space-y-4 text-left">
                    <div>
                      <span className="text-xs font-bold text-indigo-600 uppercase tracking-wide bg-indigo-50 px-2.5 py-1 rounded-full">
                        {course.category || "General"}
                      </span>
                      <h3 className="text-2xl font-extrabold text-slate-900 mt-2">{course.course_name}</h3>
                      <p className="text-slate-500 text-sm mt-1">
                        Submitted by <span className="font-semibold text-slate-700">{course.instructor}</span> • Price: <span className="font-bold text-emerald-600">₹{course.price}</span>
                      </p>
                    </div>

                    <div className="text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100 whitespace-pre-line">
                      <strong>Curriculum Overview:</strong><br />
                      {course.description}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => openPreviewModal(course)}
                        className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-800 transition border-none bg-transparent cursor-pointer p-0"
                      >
                        <PlayCircle className="w-4 h-4" />
                        Review Preview and Playlist
                      </button>
                    </div>

                    {/* Rejection input inline */}
                    {rejectingId === course.course_id && (
                      <div className="bg-rose-50/50 border border-rose-100 rounded-xl p-4 space-y-3 max-w-xl">
                        <label className="block text-xs font-bold uppercase tracking-wider text-rose-700">
                          Auditing Notes / Reason for Rejection
                        </label>
                        <textarea
                          value={rejectNotes}
                          onChange={(e) => setRejectNotes(e.target.value)}
                          placeholder="e.g. Video duration is too short, curriculum description is lacking depth..."
                          className="w-full px-3.5 py-2.5 bg-white border border-rose-200 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 outline-none transition resize-none h-20"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => {
                              setRejectingId(null);
                              setRejectNotes("");
                            }}
                            className="px-3.5 py-1.5 text-xs bg-white text-slate-600 border border-slate-200 rounded-lg font-bold cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleRejectSubmit(course.course_id)}
                            className="px-3.5 py-1.5 text-xs bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold border-none cursor-pointer shadow-sm"
                          >
                            Confirm Reject
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions column */}
                  {rejectingId !== course.course_id && (
                    <div className="flex sm:flex-row lg:flex-col gap-2 shrink-0 w-full lg:w-auto">
                      <button
                        onClick={() => openPreviewModal(course)}
                        className="flex-1 lg:w-36 flex items-center justify-center gap-1.5 px-4 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-100 font-bold rounded-xl text-xs transition cursor-pointer"
                      >
                        <ListVideo className="w-4 h-4" />
                        Review Content
                      </button>
                      <button
                        onClick={() => handleApprove(course.course_id)}
                        className="flex-1 lg:w-36 flex items-center justify-center gap-1.5 px-4 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-sm transition border-none cursor-pointer"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        Approve Live
                      </button>
                      <button
                        onClick={() => setRejectingId(course.course_id)}
                        className="flex-1 lg:w-36 flex items-center justify-center gap-1.5 px-4 py-3 bg-rose-50/50 hover:bg-rose-100/80 text-rose-700 border border-rose-100 font-bold rounded-xl text-xs transition cursor-pointer"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        Reject Audit
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Modal
        open={previewModal.isOpen}
        onCancel={closePreviewModal}
        footer={null}
        width={980}
        title={
          <span className="font-bold text-slate-900">
            Audit Content: {previewModal.course?.course_name}
          </span>
        }
        destroyOnClose
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 space-y-3">
            <div className="aspect-video bg-slate-950 rounded-xl overflow-hidden border border-slate-200">
              {previewModal.activeVideo?.videoUrl ? (
                <iframe
                  key={previewModal.activeVideo.videoUrl}
                  src={getYouTubeEmbedUrl(previewModal.activeVideo.videoUrl)}
                  title={previewModal.activeVideo.title}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-slate-400 text-sm">
                  No preview video selected.
                </div>
              )}
            </div>
            <div className="bg-slate-50 border border-slate-100 rounded-xl p-4 text-left">
              <p className="text-xs uppercase tracking-wide text-slate-500 font-bold mb-1">
                Now Reviewing
              </p>
              <h3 className="text-lg font-extrabold text-slate-900">
                {previewModal.activeVideo?.title || "No video available"}
              </h3>
              {previewModal.activeVideo?.durationMinutes > 0 && (
                <p className="text-sm text-slate-500 mt-1">
                  Duration: {previewModal.activeVideo.durationMinutes} minutes
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 text-left">
              <p className="text-sm font-extrabold text-slate-900">Course Videos</p>
              <p className="text-xs text-slate-500">
                Preview plus full instructor playlist
              </p>
            </div>

            <div className="max-h-[480px] overflow-y-auto p-3 space-y-2">
              {previewModal.loading ? (
                <div className="py-8 text-center text-slate-400 text-sm">Loading playlist...</div>
              ) : (
                <>
                  {previewModal.course?.y_link && (
                    <button
                      onClick={() =>
                        setPreviewModal((prev) => ({
                          ...prev,
                          activeVideo: {
                            id: "preview",
                            title: "Preview Lecture",
                            videoUrl: prev.course.y_link,
                            orderIndex: 0,
                          },
                        }))
                      }
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                        previewModal.activeVideo?.id === "preview"
                          ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                          : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <p className="text-xs font-bold uppercase tracking-wide">Preview</p>
                      <p className="text-sm font-bold truncate">Preview Lecture</p>
                    </button>
                  )}

                  {previewModal.videos.map((video, index) => (
                    <button
                      key={video.id}
                      onClick={() => setPreviewModal((prev) => ({ ...prev, activeVideo: video }))}
                      className={`w-full text-left p-3 rounded-xl border transition cursor-pointer ${
                        previewModal.activeVideo?.id === video.id
                          ? "bg-indigo-50 border-indigo-200 text-indigo-800"
                          : "bg-white border-slate-100 hover:bg-slate-50 text-slate-700"
                      }`}
                    >
                      <p className="text-xs font-bold uppercase tracking-wide">
                        Lesson {index + 1}
                      </p>
                      <p className="text-sm font-bold truncate">{video.title}</p>
                    </button>
                  ))}

                  {!previewModal.course?.y_link && previewModal.videos.length === 0 && (
                    <div className="py-8 text-center text-slate-400 text-sm">
                      This course has no preview video or playlist yet.
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default VerifierQueue;
