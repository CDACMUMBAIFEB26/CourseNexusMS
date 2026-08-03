import React, { useEffect, useState } from "react";
import Navbar from "../../Components/common/Navbar";
import { Link, useNavigate } from "react-router-dom";
import { learningService } from "../../api/learning.service";
import { GraduationCap, PlayCircle, Award, Trash2, Loader2 } from "lucide-react";
import { message } from "antd";
import defaultCourseImage from "../../assets/images/c1.jpg";

/**
 * What it does: Renders the Learnings React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Learnings() {
  const userId = localStorage.getItem("id");
  const [courses, setCourse] = useState([]);
  const [loading, setLoading] = useState(true);
  const [unenrollingCourseId, setUnenrollingCourseId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    /**
     * What it does: Handles the fetch course workflow used by this screen or service.
     * How it works: It validates the current inputs or state, calls the needed service
     * or browser API, then updates React state so the UI reflects the result.
     */
    async function fetchCourse() {
      if (!userId) {
        message.error("Please sign in to view your classroom.");
        navigate("/login");
        return;
      }

      try {
        const response = await learningService.getEnrollments(userId);
        if (response.success) {
          setCourse(response.data);
        } else {
          message.error(response.error || "Could not load your classroom.");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    fetchCourse();
  }, [navigate, userId]);

  /**
   * What it does: Handles the handle unenroll workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleUnenroll = async (courseId, courseName) => {
    if (!userId || !courseId || unenrollingCourseId) return;

    const confirmed = window.confirm(`Unenroll from ${courseName || "this course"}?`);
    if (!confirmed) return;

    setUnenrollingCourseId(courseId);
    try {
      const response = await learningService.unenrollCourse(userId, courseId);
      if (response.success) {
        setCourse((prev) =>
          prev.filter((course) => (course.course_id || course.course?.courseId) !== courseId)
        );
        message.success("Course removed from your classroom.");
      } else {
        message.error(response.error || "Could not unenroll from course.");
      }
    } finally {
      setUnenrollingCourseId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="mt-3 text-slate-555 font-medium">Loading your classroom...</span>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col">
        <Navbar page="learnings" />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 max-w-lg mx-auto">
          <div className="w-20 h-20 bg-indigo-55 border border-indigo-100 rounded-3xl flex items-center justify-center mb-6 shadow-md shadow-indigo-600/5">
            <GraduationCap className="w-10 h-10 text-indigo-600" />
          </div>
          <h1 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-3">
            Your classroom is empty
          </h1>
          <p className="text-slate-500 text-base leading-relaxed mb-8">
            You haven't enrolled in any courses yet. Discover our catalog of curated expert-led cohort programs to start learning.
          </p>
          <button
            onClick={() => navigate("/courses")}
            className="px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl shadow-lg shadow-indigo-600/20 transition duration-200"
          >
            Browse Course Catalog
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Navbar page="learnings" />

      {/* Classroom Header Banner */}
      <section className="bg-slate-900 text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-indigo-500 rounded-full blur-[100px]"></div>
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-2">
              Your Classroom
            </h1>
            <p className="text-slate-400 text-base">
              Resume your modules, check study guides, and continue tracking your professional learning path.
            </p>
          </div>
          <div className="flex items-center gap-3 bg-white/5 border border-white/10 backdrop-blur-md rounded-2xl p-4 shrink-0">
            <Award className="w-8 h-8 text-amber-400 shrink-0" />
            <div className="text-left">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Enrolled Courses</span>
              <span className="text-lg font-black text-white leading-none">{courses.length} Active Modules</span>
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Enrolled Courses Grid */}
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-2">
          {courses.map((course) => (
            (() => {
              const courseId = course.course_id || course.course?.courseId;
              const courseName = course.course?.courseName || course.course?.course_name || course.course_name;
              const isUnenrolling = unenrollingCourseId === courseId;

              return (
            <div
              key={course.id}
              className="flex flex-col sm:flex-row items-stretch bg-white border border-slate-200/60 rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(0,0,0,0.01)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.05)] transition-all duration-300 group"
            >
              {/* Cover Image */}
              <div className="w-full sm:w-[220px] aspect-[16/11] sm:aspect-auto shrink-0 bg-slate-100 overflow-hidden relative">
                <img
                  src={course.course?.pLink || course.course?.p_link || defaultCourseImage}
                  alt={courseName}
                  onError={(e) => {
                    e.currentTarget.src = defaultCourseImage;
                  }}
                  className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3">
                  <span className="bg-slate-950/80 backdrop-blur-md text-white font-semibold px-2.5 py-0.5 rounded-full text-[10px] uppercase tracking-wider">
                    {course.course?.category || "Tech"}
                  </span>
                </div>
              </div>

              {/* Text Description Panel */}
              <div className="p-6 flex-1 flex flex-col justify-between text-left">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-950 group-hover:text-indigo-600 transition-colors line-clamp-2 leading-snug">
                    {(courseName || "").length < 8
                      ? `${courseName} Tutorial`
                      : courseName}
                  </h3>
                  <p className="text-slate-500 text-xs mt-2 font-medium">
                    by <span className="font-semibold text-slate-700">{course.course?.instructor}</span>
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                  <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">
                    Active Module
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleUnenroll(courseId, courseName)}
                      disabled={isUnenrolling}
                      className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-100 bg-rose-50 text-rose-600 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                      title="Unenroll course"
                    >
                      {isUnenrolling ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    </button>
                    <Link to={`/course/${courseId}`} className="no-underline">
                      <button className="flex items-center gap-1.5 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/10 transition">
                        <PlayCircle className="w-4 h-4" />
                        Start Learning
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            </div>
              );
            })()
          ))}
        </div>
      </main>
    </div>
  );
}

export default Learnings;
