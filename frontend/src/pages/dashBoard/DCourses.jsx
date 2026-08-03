import { useState, useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEdit, faTrash, faPlus, faBookOpen, faVideo } from "@fortawesome/free-solid-svg-icons";
import { Modal, Form, Input, message } from "antd";
import { adminService } from "../../api/admin.service";
import { courseVideoService } from "../../api/courseVideo.service";
import CourseModal from "./CourseModal";
import DeleteModal from "./DeleteModal";

/**
 * What it does: Renders the Courses React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Courses() {
  const [courses, setCourses] = useState([]);
  const [studentCounts, setStudentCounts] = useState({});
  const [loading, setLoading] = useState(false);

  const [courseModal, setCourseModal] = useState({
    isOpen: false,
    mode: "add",
    courseId: null,
  });

  const [deleteModal, setDeleteModal] = useState({
    isOpen: false,
    course: null,
  });

  const [videoModal, setVideoModal] = useState({
    isOpen: false,
    course: null,
    videos: [],
    loading: false,
  });
  const [videoForm] = Form.useForm();

  useEffect(() => {
    fetchCourses();
  }, []);

  /**
   * What it does: Handles the fetch courses workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const fetchCourses = async () => {
    setLoading(true);
    try {
      const [courseRes, learningRes] = await Promise.all([
        adminService.getAllCourses(),
        adminService.getAllLearning(),
      ]);
      if (courseRes.success) setCourses(courseRes.data);
      if (learningRes.success) {
        const counts = {};
        learningRes.data.forEach((l) => {
          const id = l.course?.course_id || l.course_id;
          if (id) counts[id] = (counts[id] || 0) + 1;
        });
        setStudentCounts(counts);
      }
    } catch {
      message.error("Failed to fetch courses");
    } finally {
      setLoading(false);
    }
  };

  /**
   * What it does: Encapsulates the open add course modal behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const openAddCourseModal = () => {
    setCourseModal({ isOpen: true, mode: "add", courseId: null });
  };

  /**
   * What it does: Encapsulates the open edit course modal behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const openEditCourseModal = (course) => {
    setCourseModal({ isOpen: true, mode: "edit", courseId: course.course_id });
  };

  /**
   * What it does: Encapsulates the close course modal behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const closeCourseModal = () => {
    setCourseModal({ isOpen: false, mode: "add", courseId: null });
  };

  /**
   * What it does: Handles the open delete modal workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const openDeleteModal = (course) => {
    setDeleteModal({ isOpen: true, course });
  };

  /**
   * What it does: Handles the close delete modal workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, course: null });
  };

  /**
   * What it does: Handles the handle delete course workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleDeleteCourse = async (course) => {
    return await adminService.deleteCourse(course.course_id);
  };

  /**
   * What it does: Encapsulates the open video modal behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const openVideoModal = async (course) => {
    setEditVideoId(null);
    setVideoModal({ isOpen: true, course, videos: [], loading: true });
    const res = await courseVideoService.getVideos(course.course_id);
    setVideoModal((prev) => ({
      ...prev,
      videos: res.success ? res.data : [],
      loading: false,
    }));
    videoForm.resetFields();
  };

  // New state for edit mode
  const [editVideoId, setEditVideoId] = useState(null);

  /**
   * What it does: Encapsulates the open edit video behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const openEditVideo = (video) => {
    setEditVideoId(video.id);
    setVideoModal((prev) => ({ ...prev })); // keep modal open
    videoForm.setFieldsValue({
      title: video.title,
      videoUrl: video.videoUrl,
    });
  };

  /**
   * What it does: Handles the handle update video workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleUpdateVideo = async (values) => {
    if (!editVideoId) return;
    const payload = {
      ...values,
      id: editVideoId,
      courseId: videoModal.course.course_id,
    };
    const res = await courseVideoService.updateVideo(editVideoId, payload);
    if (res.success) {
      message.success("Video updated!");
      setEditVideoId(null);
      videoForm.resetFields();
      const refresh = await courseVideoService.getVideos(videoModal.course.course_id);
      setVideoModal((prev) => ({ ...prev, videos: refresh.success ? refresh.data : prev.videos }));
    } else {
      message.error(res.error || "Failed to update video");
    }
  };

  /**
   * What it does: Handles the handle add video workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleAddVideo = async (values) => {
    const res = await courseVideoService.addVideo({
      courseId: videoModal.course.course_id,
      title: values.title,
      videoUrl: values.videoUrl,
    });
    if (res.success) {
      message.success("Video added!");
      videoForm.resetFields();
      const refresh = await courseVideoService.getVideos(videoModal.course.course_id);
      setVideoModal((prev) => ({ ...prev, videos: refresh.success ? refresh.data : prev.videos }));
    } else {
      message.error(res.error || "Failed to add video");
    }
  };

  /**
   * What it does: Handles the handle delete video workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleDeleteVideo = async (id) => {
    await courseVideoService.deleteVideo(id);
    setVideoModal((prev) => ({
      ...prev,
      videos: prev.videos.filter((v) => v.id !== id),
    }));
    message.success("Video removed");
  };

  return (
    <div className="max-w-7xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-br from-indigo-100 to-purple-100">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-1">Course Management</h1>
              <p className="text-gray-600">Manage your courses and track student progress</p>
            </div>
            <button
              onClick={openAddCourseModal}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl px-6 py-3 font-semibold flex items-center gap-3 transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <FontAwesomeIcon icon={faPlus} className="text-sm" />
              Add New Course
            </button>
          </div>
        </div>

        <div className="p-8">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-200 border-t-blue-600"></div>
              <p className="mt-4 text-gray-600 font-medium">Loading your courses...</p>
            </div>
          ) : courses.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center">
              <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                <FontAwesomeIcon icon={faBookOpen} className="text-3xl text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No courses yet</h3>
              <p className="text-gray-500 mb-8 max-w-md">
                Get started by creating your first course.
              </p>
              <button
                onClick={openAddCourseModal}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl px-8 py-4 font-semibold transform hover:scale-105 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                Create Your First Course
              </button>
            </div>
          ) : (
            <div className="grid gap-4">
              {courses.map((course) => (
                <div
                  key={course.course_id}
                  className="group bg-white border border-gray-200 rounded-xl hover:shadow-lg hover:border-blue-200 transition-all duration-300 overflow-hidden"
                >
                  <div className="p-6 flex items-start justify-between">
                    <div className="flex-1 min-w-0 text-left">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        <h3 className="text-xl font-bold text-gray-900 truncate">{course.course_name}</h3>
                        {course.status === "Draft" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800 border border-slate-200">Draft</span>
                        )}
                        {course.status === "PendingVerification" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-100 animate-pulse">Pending Audit</span>
                        )}
                        {course.status === "Approved" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-100">Approved</span>
                        )}
                        {course.status === "Rejected" && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-50 text-rose-800 border border-rose-100">Rejected</span>
                        )}
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700">{course.category || "General"}</span>
                      </div>
                      
                      {course.status === "Rejected" && course.verificationNotes && (
                        <div className="mb-4 text-xs text-rose-700 bg-rose-50/50 p-3 rounded-xl border border-rose-100 max-w-xl">
                          <strong>Rejection Feedback:</strong> {course.verificationNotes}
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        {course.instructor && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Instructor:</span>
                            <span className="text-sm font-medium text-gray-900">{course.instructor}</span>
                          </div>
                        )}
                        {course.price !== undefined && (
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                            <span className="text-sm text-gray-600">Price:</span>
                            <span className="text-lg font-bold text-green-600">₹{course.price}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-2">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="text-sm text-gray-600">Students:</span>
                          <span className="text-sm font-medium text-gray-900">{studentCounts[course.course_id] || 0}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-6 shrink-0">
                      {(course.status === "Draft" || course.status === "Rejected" || !course.status) && (
                        <button
                          onClick={async () => {
                            const res = await adminService.updateCourseStatus(course.course_id, "PendingVerification");
                            if (res.success) {
                              message.success("Submitted for quality verification!");
                              fetchCourses();
                            } else {
                              message.error(res.error);
                            }
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg px-3 py-2 text-xs font-bold transition shadow-sm mr-2 cursor-pointer border-none"
                        >
                          Submit for Audit
                        </button>
                      )}
                      <button
                        onClick={() => openVideoModal(course)}
                        title="Manage Videos"
                        className="p-2.5 rounded-lg text-gray-500 hover:text-purple-600 hover:bg-purple-50 transition-all duration-200 cursor-pointer border-none"
                      >
                        <FontAwesomeIcon icon={faVideo} className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openEditCourseModal(course)}
                        className="p-2.5 rounded-lg text-gray-500 hover:text-blue-600 hover:bg-blue-50 transition-all duration-200 cursor-pointer border-none"
                      >
                        <FontAwesomeIcon icon={faEdit} className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => openDeleteModal(course)}
                        className="p-2.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50 transition-all duration-200 cursor-pointer border-none"
                      >
                        <FontAwesomeIcon icon={faTrash} className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <CourseModal
        isOpen={courseModal.isOpen}
        onClose={closeCourseModal}
        onSuccess={fetchCourses}
        courseId={courseModal.courseId}
        mode={courseModal.mode}
      />
      <DeleteModal
        isOpen={deleteModal.isOpen}
        onClose={closeDeleteModal}
        onSuccess={fetchCourses}
        onDelete={handleDeleteCourse}
        item={deleteModal.course}
        itemType="Course"
        title="Delete Course"
        description="Are you sure you want to delete this course?"
        itemDisplayName={deleteModal.course?.course_name}
      />

      {/* Video Playlist Manager Modal */}
      <Modal
        open={videoModal.isOpen}
        onCancel={() => setVideoModal((p) => ({ ...p, isOpen: false }))}
        footer={null}
        title={
          <span className="font-bold text-slate-800">
            📹 Manage Videos — {videoModal.course?.course_name}
          </span>
        }
        width={600}
      >
        {/* Existing Videos */}
        <div className="mb-6">
          {videoModal.loading ? (
            <div className="text-center py-8 text-slate-400">Loading videos...</div>
          ) : videoModal.videos.length === 0 ? (
            <div className="text-center py-6 text-slate-400 text-sm">No videos yet. Add your first lesson below.</div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {videoModal.videos.map((v, idx) => (
                <div key={v.id} className="flex items-center justify-between bg-slate-50 rounded-xl px-4 py-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 h-6 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-xs font-bold shrink-0">{idx + 1}</span>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800 truncate">{v.title}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteVideo(v.id)}
                    className="text-red-400 hover:text-red-600 text-xs font-bold border-none bg-transparent cursor-pointer ml-4 shrink-0"
                  >
                    Remove
                  </button>
                  <button
                    onClick={() => openEditVideo(v)}
                    className="text-blue-500 hover:text-blue-700 text-xs font-bold border-none bg-transparent cursor-pointer ml-2 shrink-0"
                  >
                    Edit
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add / Edit Lesson Form */}
        <div className="border-t border-slate-100 pt-5">
          <p className="text-sm font-bold text-slate-700 mb-3">{editVideoId ? "Edit Lesson" : "Add New Lesson"}</p>
          <Form form={videoForm} layout="vertical" onFinish={editVideoId ? handleUpdateVideo : handleAddVideo}>
            <Form.Item name="title" label="Lesson Title" rules={[{ required: true, message: "Enter a lesson title" }]}>
              <Input placeholder="e.g. Introduction to React Hooks" />
            </Form.Item>
            <Form.Item name="videoUrl" label="YouTube URL" rules={[{ required: true, message: "Enter a YouTube URL" }]}>
              <Input placeholder="https://www.youtube.com/watch?v=..." />
            </Form.Item>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 font-bold border-none cursor-pointer transition"
            >
              {editVideoId ? "Update Lesson" : "+ Add Lesson"}
            </button>
          </Form>
        </div>
      </Modal>
    </div>
  );
}

export default Courses;
