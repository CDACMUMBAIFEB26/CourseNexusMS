import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../../Components/common/Navbar";
import Footer from "../../Components/common/Footer";
import { faGraduationCap, faAward, faStar } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import c1 from "../../assets/images/c1.jpg";
import c2 from "../../assets/images/html.png";
import c3 from "../../assets/images/sql.jpg";
import c4 from "../../assets/images/python.jpg";
import c5 from "../../assets/images/java.png";
import c6 from "../../assets/images/css.png";
import bannerImg from "../../assets/images/home-banner.png";
import { courseService } from "../../api/course.service";
import { learningService } from "../../api/learning.service";

/**
 * What it does: Renders the Home React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Home() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const userId = localStorage.getItem("id");

  const fallbackImages = [c1, c2, c3, c4, c5, c6];

  useEffect(() => {
    /**
     * What it does: Handles the fetch available courses workflow used by this screen or
     * service.
     * How it works: It validates the current inputs or state, calls the needed service
     * or browser API, then updates React state so the UI reflects the result.
     */
    const fetchAvailableCourses = async () => {
      try {
        const res = await courseService.getAllCourses();
        if (res.success) {
          setCourses(res.data.filter((course) => course.status === "Approved").slice(0, 6));
        }

        if (userId) {
          const enrollmentsRes = await learningService.getEnrollments(userId);
          if (enrollmentsRes.success) {
            setEnrolledCourseIds(enrollmentsRes.data.map((item) => item.course_id));
          }
        }
      } finally {
        setLoadingCourses(false);
      }
    };

    fetchAvailableCourses();
  }, [userId]);

  const featureData = [
    {
      icon: faGraduationCap,
      title: "Premium Mentorship",
      desc: "Receive dedicated, one-on-one guidance from industry professionals who help you build real-world project portfolios.",
      badge: "Mentoring",
      color: "from-blue-500 to-indigo-600"
    },
    {
      icon: faStar,
      title: "Interactive Syllabus",
      desc: "Learn-by-doing with integrated sandboxes, quizzes, and live coding exercises designed for modern developers.",
      badge: "E-Learning",
      color: "from-amber-500 to-orange-600"
    },
    {
      icon: faAward,
      title: "Global Certification",
      desc: "Earn verifiable cryptographic certificate badges upon completion that are recognized by top tech companies.",
      badge: "Badges",
      color: "from-cyan-500 to-emerald-600"
    }
  ];

  return (
    <div className="bg-[#f8fafc] min-h-screen text-slate-800 font-sans selection:bg-indigo-500 selection:text-white">
      <Navbar page="home" />

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center py-20 px-6 overflow-hidden">
        {/* Background Effects */}
        <div className="absolute inset-0 z-0">
          <img
            src={bannerImg}
            alt="CourseNexus Banner"
            className="w-full h-full object-cover brightness-[0.2] contrast-[1.1] scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-tr from-slate-950 via-slate-900/90 to-transparent"></div>
          {/* Subtle glowing orbs */}
          <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/20 rounded-full blur-[100px] animate-pulse"></div>
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] animate-pulse delay-1000"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto text-center">
          <span className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-300 border border-indigo-500/30 backdrop-blur-md mb-6 animate-fadeInUp">
            ✨ Elevate Your Skillset Today
          </span>
          <h2 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 animate-fadeInUp delay-100 leading-[1.15]">
            Enhance Your Future With <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent drop-shadow-sm font-black">
              CourseNexus
            </span>
          </h2>
          <p className="text-slate-300 max-w-3xl mx-auto text-lg md:text-xl leading-relaxed mb-10 animate-fadeInUp delay-200">
            Ditch generic tutorials. Join our specialized cohort learning platform designed to take you from a curious beginner to a job-ready professional with structured, verified courses.
          </p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 animate-fadeInUp delay-300">
            <button
              onClick={() => navigate("/courses")}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-white font-bold hover:opacity-95 shadow-[0_4px_20px_rgba(99,102,241,0.4)] transition duration-200 transform hover:-translate-y-0.5"
            >
              Get Started Now
            </button>
            <a
              href="#features"
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-white/10 text-white border border-white/20 font-bold hover:bg-white/15 backdrop-blur-md transition duration-200"
            >
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 relative z-10 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase mb-3">Why CourseNexus</h2>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Designed for Modern Tech Learning
          </h1>
          <p className="text-slate-500 mt-4 text-lg">
            Say goodbye to passive video watching. We bring you features built for deep compression and practical skill retention.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {featureData.map((feature, index) => (
            <div
              key={index}
              className="p-8 rounded-3xl bg-white border border-slate-100 shadow-[0_10px_30px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.06)] hover:-translate-y-1.5 transition-all duration-300 group"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} text-white flex items-center justify-center shadow-lg mb-6 group-hover:scale-110 transition-transform duration-300`}>
                <FontAwesomeIcon icon={feature.icon} className="text-2xl" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-md">
                {feature.badge}
              </span>
              <h3 className="text-2xl font-bold text-slate-950 mt-4 mb-3">{feature.title}</h3>
              <p className="text-slate-500 leading-relaxed text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Courses Showcase Section */}
      <section id="course" className="py-24 px-6 bg-slate-50 border-y border-slate-100">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16">
            <div className="max-w-xl">
              <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase mb-3">Featured Catalog</h2>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                Our Popular Cohort Courses
              </h1>
              <p className="text-slate-500 mt-3">
                Join thousands of enrolled students. Learn real skills with verified certification.
              </p>
            </div>
            <button
              onClick={() => navigate("/courses")}
              className="mt-6 md:mt-0 px-6 py-3 rounded-xl bg-indigo-600 text-white font-bold hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 transition"
            >
              View Full Catalog →
            </button>
          </div>

          {loadingCourses ? (
            <div className="flex justify-center items-center h-48">
              <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          ) : courses.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-3xl border border-slate-100">
              <p className="text-slate-500 font-medium">No available courses right now. Please check back soon.</p>
            </div>
          ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course, index) => {
              const isEnrolled = enrolledCourseIds.includes(course.course_id);

              return (
              <div
                key={course.course_id}
                className="bg-white rounded-3xl overflow-hidden border border-slate-100 hover:border-indigo-100 shadow-[0_10px_35px_rgba(0,0,0,0.02)] hover:shadow-[0_20px_45px_rgba(99,102,241,0.07)] hover:-translate-y-1.5 transition-all duration-300 group flex flex-col h-full"
              >
                <div className="relative overflow-hidden aspect-[16/10]">
                  <img
                    src={course.p_link || fallbackImages[index % fallbackImages.length]}
                    alt={course.course_name}
                    onError={(e) => {
                      e.currentTarget.src = fallbackImages[index % fallbackImages.length];
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-slate-950/80 backdrop-blur-md text-white font-semibold px-3 py-1 rounded-full text-xs">
                      {course.category || "General"}
                    </span>
                  </div>
                  <div className="absolute bottom-4 right-4">
                    <span className="bg-indigo-600 text-white font-bold px-3.5 py-1.5 rounded-2xl text-sm shadow-md">
                      ₹{course.price}
                    </span>
                  </div>
                </div>

                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-bold text-slate-950 mb-3 group-hover:text-indigo-600 transition-colors line-clamp-2">
                    {course.course_name}
                  </h3>

                  <div className="flex items-center gap-1.5 mb-6">
                    <div className="flex text-amber-400 text-sm">
                      {[...Array(5)].map((_, i) => (
                        <FontAwesomeIcon key={i} icon={faStar} />
                      ))}
                    </div>
                    <span className="text-slate-400 text-xs font-medium">Available now</span>
                  </div>

                  <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-slate-400 text-xs">Full Lifetime Access</span>
                    <button
                      onClick={() => navigate(isEnrolled ? `/course/${course.course_id}` : `/checkout/${course.course_id}`)}
                      className={`font-bold text-sm transition ${
                        isEnrolled
                          ? "text-emerald-600 hover:text-emerald-800"
                          : "text-indigo-600 hover:text-indigo-800"
                      }`}
                    >
                      {isEnrolled ? "Go to Learning ->" : "Enrol Now ->"}
                    </button>
                  </div>
                </div>
              </div>
              );
            })}
          </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default Home;
