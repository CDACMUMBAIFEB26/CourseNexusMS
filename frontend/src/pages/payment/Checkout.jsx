import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { message } from "antd";
import { ArrowLeft, CreditCard, ShieldCheck, Tag } from "lucide-react";
import Navbar from "../../Components/common/Navbar";
import { courseService } from "../../api/course.service";
import { learningService } from "../../api/learning.service";
import defaultCourseImage from "../../assets/images/c1.jpg";
import { matchesPattern, validationMessages, validationPatterns } from "../../utils/validation";

const FREE_COUPON_CODE = "COURSENEXUS100";

/**
 * What it does: Handles the get you tube embed url workflow used by this screen or
 * service.
 * How it works: It validates the current inputs or state, calls the needed service or
 * browser API, then updates React state so the UI reflects the result.
 */
const getYouTubeEmbedUrl = (url) => {
  if (!url) return "";
  const shortMatch = url.match(/youtu\.be\/([^?&]+)/);
  if (shortMatch) return `https://www.youtube.com/embed/${shortMatch[1]}?autoplay=0&rel=0`;
  const longMatch = url.match(/[?&]v=([^&]+)/);
  if (longMatch) return `https://www.youtube.com/embed/${longMatch[1]}?autoplay=0&rel=0`;
  return url;
};

/**
 * What it does: Renders the Checkout React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Checkout() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [couponCode, setCouponCode] = useState("");
  const [couponApplied, setCouponApplied] = useState(false);
  const [address, setAddress] = useState("");
  const [addressTouched, setAddressTouched] = useState(false);

  const authToken = localStorage.getItem("token");
  const userId = localStorage.getItem("id");
  const parsedCourseId = Number(courseId);

  const coursePrice = Number(course?.price || 0);
  const finalPrice = couponApplied ? 0 : coursePrice;

  const discountText = useMemo(() => {
    if (!couponApplied) return "No coupon applied";
    return `Coupon ${FREE_COUPON_CODE} applied`;
  }, [couponApplied]);

  useEffect(() => {
    /**
     * What it does: Handles the fetch course workflow used by this screen or service.
     * How it works: It validates the current inputs or state, calls the needed service
     * or browser API, then updates React state so the UI reflects the result.
     */
    const fetchCourse = async () => {
      if (!Number.isInteger(parsedCourseId) || parsedCourseId <= 0) {
        message.error("Invalid course selected.");
        setLoading(false);
        navigate("/courses");
        return;
      }

      try {
        const res = await courseService.getCourseById(parsedCourseId);
        if (res.success) {
          setCourse(res.data);
        } else {
          message.error(res.error || "Could not load course.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchCourse();
  }, [navigate, parsedCourseId]);

  /**
   * What it does: Encapsulates the apply coupon behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const applyCoupon = () => {
    if (couponCode.trim().toUpperCase() === FREE_COUPON_CODE) {
      setCouponApplied(true);
      message.success("Coupon applied. This course is now free.");
    } else {
      setCouponApplied(false);
      message.error("Invalid coupon code.");
    }
  };

  /**
   * What it does: Encapsulates the enroll after checkout behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const enrollAfterCheckout = async () => {
    const res = await learningService.enrollCourse(userId, parsedCourseId);
    if (res.success) {
      message.success("Enrollment complete. Redirecting to classroom...");
      navigate(`/course/${courseId}`);
    } else {
      message.error(res.error || "Enrollment failed. Please try again.");
    }
  };

  /**
   * What it does: Handles the handle checkout workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleCheckout = async () => {
    if (!authToken) {
      message.error("Please sign in before enrolling.");
      setTimeout(() => navigate("/login"), 1000);
      return;
    }

    if (!userId || !Number.isInteger(parsedCourseId) || parsedCourseId <= 0) {
      message.error("Invalid enrollment request. Please choose a course again.");
      navigate("/courses");
      return;
    }

    setProcessing(true);
    try {
      const enrollmentRes = await learningService.getEnrollments(userId);
      if (enrollmentRes.success && enrollmentRes.data.some((item) => item.course_id === parsedCourseId)) {
        message.info("You are already enrolled in this course.");
        navigate(`/course/${courseId}`);
        return;
      }

      if (finalPrice > 0) {
        message.info("Payment integration is not completed yet. Apply a coupon to make this course free and enroll.");
        return;
      }

      if (!address.trim()) {
        message.error("Please enter your billing address.");
        setAddressTouched(true);
        return;
      }

      if (!matchesPattern(address, validationPatterns.address)) {
        message.error(validationMessages.address);
        setAddressTouched(true);
        return;
      }

      await enrollAfterCheckout();
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar page="courses" />
        <div className="flex h-[70vh] items-center justify-center">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent"></div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar page="courses" />
        <div className="mx-auto max-w-3xl px-6 py-20 text-center">
          <h1 className="text-2xl font-black text-slate-950">Course not found</h1>
          <button onClick={() => navigate("/courses")} className="mt-6 rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white">
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <Navbar page="courses" />

      <main className="mx-auto max-w-6xl px-6 py-10">
        <button onClick={() => navigate("/courses")} className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-slate-500 hover:text-indigo-600">
          <ArrowLeft className="h-4 w-4" />
          Back to courses
        </button>

        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-widest text-indigo-600">Secure Checkout</p>
              <h1 className="mt-2 text-3xl font-black text-slate-950">Complete your enrollment</h1>
              <p className="mt-2 text-sm text-slate-500">Payment integration is not completed yet. Apply a coupon to make paid courses free, then enroll.</p>
            </div>

            {/* Billing Address — only field required */}
            <div className="grid gap-5">
              <label className="block">
                <span className="text-sm font-bold text-slate-700">
                  Billing Address <span className="text-rose-500">*</span>
                </span>
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  onBlur={() => setAddressTouched(true)}
                  rows={3}
                  className={`mt-2 w-full rounded-xl border px-4 py-3 outline-none resize-none transition-all focus:ring-2 ${
                    !addressTouched || !address.trim()
                      ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                      : matchesPattern(address, validationPatterns.address)
                      ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                      : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                  }`}
                  placeholder="House no., Street, City, State, PIN code"
                />
                {/* character counter */}
                <div className="mt-1 flex items-center justify-between">
                  {addressTouched && address.trim() && !matchesPattern(address, validationPatterns.address) && (
                    <p className="text-xs text-rose-600 flex items-center gap-1">
                      <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                      </svg>
                      {validationMessages.address}
                    </p>
                  )}
                  {addressTouched && matchesPattern(address, validationPatterns.address) && (
                    <p className="text-xs text-emerald-600 flex items-center gap-1">
                      <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      Looks good!
                    </p>
                  )}
                  {!addressTouched && (
                    <p className="text-xs text-slate-400">Required — minimum 10 characters</p>
                  )}
                  <span className={`text-xs ml-auto font-mono ${
                    address.trim().length >= 10 ? "text-emerald-600" : "text-slate-400"
                  }`}>
                    {address.trim().length}/300
                  </span>
                </div>
              </label>
            </div>

            <div className="mt-8 rounded-2xl border border-indigo-100 bg-indigo-50 p-5">
              <div className="flex items-center gap-2 text-sm font-black text-indigo-700">
                <Tag className="h-4 w-4" />
                Coupon
              </div>
              <p className="mt-2 text-sm text-slate-600">
                Use this coupon for 100% discount on any course: <span className="font-black text-slate-950">{FREE_COUPON_CODE}</span>
              </p>
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <input
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 rounded-xl border border-indigo-100 px-4 py-3 outline-none focus:border-indigo-500"
                  placeholder="Enter coupon code"
                />
                <button onClick={applyCoupon} className="rounded-xl bg-indigo-600 px-5 py-3 font-bold text-white hover:bg-indigo-700">
                  Apply Coupon
                </button>
              </div>
            </div>
          </section>

          <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
            {course.y_link ? (
              <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-950">
                <iframe
                  src={getYouTubeEmbedUrl(course.y_link)}
                  title={`${course.course_name} overview`}
                  width="100%"
                  height="100%"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-none"
                />
              </div>
            ) : (
              <img
                src={course.p_link || defaultCourseImage}
                alt={course.course_name}
                onError={(e) => {
                  e.currentTarget.src = defaultCourseImage;
                }}
                className="h-44 w-full rounded-xl object-cover bg-slate-100"
              />
            )}
            <h2 className="mt-5 text-xl font-black text-slate-950">{course.course_name}</h2>
            <p className="mt-2 text-sm text-slate-500">by <span className="font-bold text-slate-700">{course.instructor}</span></p>
            <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-500">{course.description}</p>

            <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Course price</span>
                <span className="font-bold text-slate-900">₹{coursePrice}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-slate-500">Discount</span>
                <span className="font-bold text-emerald-600">{couponApplied ? `-₹${coursePrice}` : "₹0"}</span>
              </div>
              <div className="flex justify-between border-t border-slate-100 pt-3 text-lg font-black">
                <span>Total</span>
                <span>₹{finalPrice}</span>
              </div>
              <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-500">{discountText}</p>
            </div>

            <button
              onClick={handleCheckout}
              disabled={processing}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-2xl bg-slate-950 px-5 py-4 font-black text-white transition hover:bg-indigo-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {finalPrice === 0 ? <ShieldCheck className="h-5 w-5" /> : <CreditCard className="h-5 w-5" />}
              {processing ? "Processing..." : finalPrice === 0 ? "Enroll Free" : "Payment unavailable"}
            </button>
          </aside>
        </div>
      </main>
    </div>
  );
}

export default Checkout;
