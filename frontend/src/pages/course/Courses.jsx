import React, { useEffect, useState } from "react";
import Navbar from "../../Components/common/Navbar";
import { useNavigate } from "react-router-dom";
import { courseService } from "../../api/course.service";
import { learningService } from "../../api/learning.service";
import { Search, Filter, BookOpen, ShoppingCart } from "lucide-react";
import defaultCourseImage from "../../assets/images/c1.jpg";

/**
 * What it does: Renders the Courses React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Courses() {
  const [courses, setCourses] = useState([]);
  const [enrolled, setEnrolled] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const userId = localStorage.getItem("id");
  const navigate = useNavigate();

  useEffect(() => {
    /**
     * What it does: Handles the fetch data workflow used by this screen or service.
     * How it works: It validates the current inputs or state, calls the needed service
     * or browser API, then updates React state so the UI reflects the result.
     */
    const fetchData = async () => {
      try {
        const coursesRes = await courseService.getAllCourses();
        if (coursesRes.success) setCourses(coursesRes.data);

        if (userId) {
          const enrollmentsRes = await learningService.getEnrollments(userId);
          if (enrollmentsRes.success) {
            setEnrolled(enrollmentsRes.data.map((item) => item.course_id));
          }
        }
      } catch (err) {
        console.error("Error loading courses:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  const categories = ["All", ...new Set(courses.map((c) => c.category || "General"))];

  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      course.course_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.instructor.toLowerCase().includes(searchQuery.toLowerCase());

    const courseCat = course.category || "General";
    const matchesCategory =
      selectedCategory === "All" || courseCat.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Navbar page="courses" />

      <section className="bg-slate-900 text-white py-16 px-6 relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 h-[300px] w-[800px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-500 blur-[100px]"></div>
        </div>

        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
          <div>
            <h1 className="mb-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Explore Professional Courses
            </h1>
            <p className="max-w-xl text-base text-slate-400">
              Learn specialized technical skills and gain certifications from industry-expert cohorts on CourseNexus.
            </p>
          </div>
          <div className="w-full shrink-0 md:w-auto">
            <div className="relative w-full sm:w-80">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search courses or authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/10 py-3 pl-10 pr-4 text-white placeholder:text-slate-400 transition duration-200 focus:bg-white focus:text-slate-900 focus:placeholder:text-slate-500 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-6 py-12">
        <div className="scrollbar-none mb-10 flex items-center gap-2 overflow-x-auto border-b border-slate-100 pb-4">
          <div className="mr-2 flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-slate-400">
            <Filter className="h-4 w-4" />
            <span>Filters:</span>
          </div>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-xl px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/10"
                  : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex h-64 items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="flex h-64 flex-col items-center justify-center text-center">
            <BookOpen className="mb-4 h-12 w-12 text-slate-300" />
            <p className="text-lg font-medium text-slate-500">No courses found matching your criteria</p>
          </div>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {filteredCourses.map((course) => (
              <div
                key={course.course_id}
                className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200/60 bg-white shadow-[0_4px_25px_rgba(0,0,0,0.02)] transition-all duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-[0_15px_45px_rgba(99,102,241,0.08)]"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={course.p_link || defaultCourseImage}
                    alt={course.course_name}
                    onError={(e) => {
                      e.currentTarget.src = defaultCourseImage;
                    }}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute left-4 top-4">
                    <span className="rounded-full bg-slate-950/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
                      {course.category || "General"}
                    </span>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <span className="rounded-2xl bg-indigo-600 px-3 py-1.5 text-sm font-bold text-white shadow-md">
                      ₹{course.price}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <h3 className="mb-3 line-clamp-2 text-xl font-bold leading-snug text-slate-950 transition-colors group-hover:text-indigo-600">
                    {course.course_name.length < 8 ? `${course.course_name} Tutorial` : course.course_name}
                  </h3>

                  <p className="mb-6 flex items-center text-sm text-slate-500">
                    <span className="mr-2 h-1.5 w-1.5 rounded-full bg-indigo-500"></span>
                    by <span className="ml-1 font-semibold text-slate-700">{course.instructor}</span>
                  </p>

                  <div className="mt-auto flex items-center justify-between gap-4 border-t border-slate-100 pt-5">
                    {enrolled.includes(course.course_id) ? (
                      <button
                        onClick={() => navigate("/Learnings")}
                        className="w-full rounded-2xl border border-emerald-100 bg-emerald-50 py-3.5 text-sm font-bold text-emerald-700 transition duration-200 hover:bg-emerald-100/80"
                      >
                        Go to Classroom
                      </button>
                    ) : (
                      <button
                        onClick={() => navigate(`/checkout/${course.course_id}`)}
                        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-900 py-3.5 text-sm font-bold text-white transition duration-200 hover:bg-indigo-600 hover:shadow-lg hover:shadow-indigo-600/10"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        {course.price > 0 ? `Enroll · ₹${course.price}` : "Enroll Free"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Courses;
