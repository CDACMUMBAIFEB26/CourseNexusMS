import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  BookOpen, ChevronLeft, Calendar, Award, Globe, Video,
  Bot, MessageSquare, Star, HelpCircle, CheckCircle, Send, PlayCircle
} from "lucide-react";
import Navbar from "../../Components/common/Navbar";
import { courseService } from "../../api/course.service";
import { aiService } from "../../api/ai.service";
import { assessmentService } from "../../api/assessment.service";
import { doubtService } from "../../api/doubt.service";
import { feedbackService } from "../../api/feedback.service";
import { courseVideoService } from "../../api/courseVideo.service";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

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

// Certificate template component
/**
 * What it does: Renders the CertificateTemplate React UI section or page.
 * How it works: It combines props, local state, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
const CertificateTemplate = React.forwardRef(({ course, studentName }, ref) => (
  <div ref={ref} className="w-[800px] h-[566px] bg-white relative overflow-hidden flex flex-col items-center justify-center p-12 border-8 border-indigo-600">
    <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-600 to-purple-600" />
    <div className="absolute bottom-0 left-0 w-full h-2 bg-gradient-to-r from-purple-600 to-indigo-600" />
    <p className="text-sm uppercase tracking-[0.3em] text-slate-500 font-semibold mb-4">CourseNexus · Certificate of Completion</p>
    <h1 className="text-5xl font-black text-slate-900 tracking-tight text-center leading-none mb-2">
      {studentName}
    </h1>
    <p className="text-slate-500 text-base mb-8">has successfully completed</p>
    <h2 className="text-2xl font-extrabold text-indigo-700 text-center mb-2">{course.course_name}</h2>
    <p className="text-slate-500 text-sm mb-8">taught by <span className="font-semibold text-slate-700">{course.instructor}</span></p>
    <div className="flex items-center gap-2 mb-6">
      {[...Array(5)].map((_, i) => <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />)}
    </div>
    <p className="text-xs text-slate-400 uppercase tracking-widest">Issued: {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
  </div>
));

const TABS = [
  { id: "learn", label: "Learn", icon: PlayCircle },
  { id: "ai", label: "AI Assistant", icon: Bot },
  { id: "quiz", label: "Assessment", icon: HelpCircle },
  { id: "qa", label: "Q&A Forum", icon: MessageSquare },
  { id: "feedback", label: "Reviews", icon: Star },
];

/**
 * What it does: Renders the Course React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
const Course = () => {
  const [course, setCourse] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [activeTab, setActiveTab] = useState("learn");

  // Videos playlist
  const [videos, setVideos] = useState([]);
  const [activeVideoUrl, setActiveVideoUrl] = useState("");

  // AI
  const [aiMessages, setAiMessages] = useState([]);
  const [aiInput, setAiInput] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Assessment
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizStatus, setQuizStatus] = useState(null);

  // Q&A
  const [doubts, setDoubts] = useState([]);
  const [newQuestion, setNewQuestion] = useState("");
  const [postingDoubt, setPostingDoubt] = useState(false);

  // Feedback
  const [feedbackList, setFeedbackList] = useState([]);
  const [myRating, setMyRating] = useState(5);
  const [myComment, setMyComment] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  // Certificate
  const certRef = useRef(null);

  const navigate = useNavigate();
  const location = useLocation();
  const courseId = parseInt(location.pathname.split("/")[2]);
  const studentName = localStorage.getItem("name") || "Student";
  const token = localStorage.getItem("token");

  useEffect(() => {
    /**
     * What it does: Handles the init workflow used by this screen or service.
     * How it works: It validates the current inputs or state, calls the needed service
     * or browser API, then updates React state so the UI reflects the result.
     */
    async function init() {
      try {
        const [courseRes, quizStatusRes, videosRes] = await Promise.all([
          courseService.getCourseById(courseId),
          token ? assessmentService.getStatus(courseId) : Promise.resolve({ success: false }),
          courseVideoService.getVideos(courseId),
        ]);
        if (courseRes.success) setCourse(courseRes.data);
        else setError(true);

        if (videosRes.success && videosRes.data.length > 0) {
          setVideos(videosRes.data);
          setActiveVideoUrl(videosRes.data[0].videoUrl);
        }

        if (quizStatusRes.success) setQuizStatus(quizStatusRes.data);
      } catch {
        setError(true);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [courseId, token]);

  /**
   * What it does: Loads the questions data needed by the current UI.
   * How it works: It calls the matching frontend service, checks the normalized success
   * flag, and stores returned data in React state so the view can re-render.
   */
  const loadQuestions = useCallback(async () => {
    setLoadingQuiz(true);
    const res = await assessmentService.getQuestions(courseId);
    if (res.success) setQuestions(res.data);
    setLoadingQuiz(false);
  }, [courseId]);

  /**
   * What it does: Loads the doubts data needed by the current UI.
   * How it works: It calls the matching frontend service, checks the normalized success
   * flag, and stores returned data in React state so the view can re-render.
   */
  const loadDoubts = useCallback(async () => {
    const res = await doubtService.getCourseDoubts(courseId);
    if (res.success) setDoubts(res.data);
  }, [courseId]);

  /**
   * What it does: Loads the feedback data needed by the current UI.
   * How it works: It calls the matching frontend service, checks the normalized success
   * flag, and stores returned data in React state so the view can re-render.
   */
  const loadFeedback = useCallback(async () => {
    const res = await feedbackService.getCourseFeedback(courseId);
    if (res.success) setFeedbackList(res.data);
  }, [courseId]);

  // Load tab-specific data
  useEffect(() => {
    if (activeTab === "quiz" && questions.length === 0 && !assessmentResult) {
      loadQuestions();
    }
    if (activeTab === "qa" && doubts.length === 0) {
      loadDoubts();
    }
    if (activeTab === "feedback" && feedbackList.length === 0) {
      loadFeedback();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, loadQuestions, loadDoubts, loadFeedback]);

  /**
   * What it does: Handles the send ai message workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const sendAiMessage = async () => {
    if (!aiInput.trim() || aiLoading) return;
    const q = aiInput.trim();
    setAiInput("");
    setAiMessages((prev) => [...prev, { role: "user", text: q }]);
    setAiLoading(true);
    const res = await aiService.askAi(courseId, q);
    setAiMessages((prev) => [
      ...prev,
      { role: "ai", text: res.success ? res.response : "Sorry, AI assistant is temporarily unavailable." },
    ]);
    setAiLoading(false);
  };

  /**
   * What it does: Handles the submit quiz workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const submitQuiz = async () => {
    if (Object.keys(answers).length === 0) return;
    setSubmittingQuiz(true);
    const res = await assessmentService.submitAssessment(courseId, answers);
    if (res.success) {
      setAssessmentResult(res.data);
      const statusRes = await assessmentService.getStatus(courseId);
      if (statusRes.success) setQuizStatus(statusRes.data);
    }
    setSubmittingQuiz(false);
  };

  /**
   * What it does: Handles the post doubt workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const postDoubt = async () => {
    if (!newQuestion.trim() || !token) return;
    setPostingDoubt(true);
    const res = await doubtService.createDoubt(courseId, newQuestion);
    if (res.success) {
      setNewQuestion("");
      loadDoubts();
    }
    setPostingDoubt(false);
  };

  /**
   * What it does: Handles the submit feedback workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const submitFeedback = async () => {
    if (!token || !myComment.trim()) return;
    setSubmittingFeedback(true);
    const res = await feedbackService.submitFeedback(courseId, myRating, myComment);
    if (res.success) {
      setMyComment("");
      setMyRating(5);
      loadFeedback();
    }
    setSubmittingFeedback(false);
  };

  /**
   * What it does: Handles the download certificate workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const downloadCertificate = async () => {
    if (!certRef.current) return;
    const canvas = await html2canvas(certRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({ orientation: "landscape", unit: "px", format: [800, 566] });
    pdf.addImage(imgData, "PNG", 0, 0, 800, 566);
    pdf.save(`${studentName.replace(/\s+/g, "_")}_${course.course_name?.replace(/\s+/g, "_")}_Certificate.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="mt-3 text-slate-500 font-medium">Loading course content...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center text-center p-6">
        <span className="text-rose-500 font-bold text-lg mb-2">Error loading course</span>
        <button onClick={() => navigate("/courses")} className="px-4 py-2 bg-indigo-600 text-white rounded-xl">Go Back</button>
      </div>
    );
  }

  const avgRating = feedbackList.length
    ? (feedbackList.reduce((a, f) => a + f.rating, 0) / feedbackList.length).toFixed(1)
    : null;
  const currentVideoUrl = activeVideoUrl || course.y_link;
  const assessmentReviewByQuestion = (assessmentResult?.results || []).reduce((acc, item) => {
    acc[item.questionId] = item;
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Navbar page="courses" />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate("/Learnings")}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 rounded-xl shadow-sm hover:shadow transition font-semibold text-sm"
          >
            <ChevronLeft className="w-4 h-4" />
            My Classroom
          </button>
          <h1 className="text-xl font-extrabold text-slate-900 truncate">{course.course_name}</h1>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 border-b border-slate-200 mb-8 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-5 py-3.5 text-sm font-bold whitespace-nowrap border-b-2 transition-all duration-200 cursor-pointer border-none bg-transparent ${
                  activeTab === tab.id
                    ? "border-indigo-600 text-indigo-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* ── Tab: Learn ── */}
        {activeTab === "learn" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            <div className="lg:col-span-2 space-y-6">
              {/* Video Player */}
              <div className="bg-slate-950 rounded-3xl overflow-hidden shadow-xl border border-slate-900 aspect-video relative">
                {currentVideoUrl ? (
                  <iframe
                    src={getYouTubeEmbedUrl(currentVideoUrl)}
                    title={course.course_name}
                    width="100%" height="100%"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="absolute inset-0 w-full h-full border-none"
                  />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-slate-300">
                    <Video className="mb-3 h-10 w-10 text-slate-500" />
                    <p className="text-sm font-bold">No video lessons have been added yet.</p>
                    <p className="mt-1 text-xs text-slate-500">Course materials will appear here when the instructor adds a playlist.</p>
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="bg-white rounded-3xl border border-slate-200/60 p-8 shadow-sm">
                <h3 className="text-xl font-bold text-slate-950 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-600" />
                  Course Curriculum & Overview
                </h3>
                <p className="text-slate-600 leading-relaxed whitespace-pre-line text-base">{course.description}</p>
              </div>
            </div>

            {/* Sidebar: Video Playlist or Course Info */}
            <div className="space-y-4">
              {videos.length > 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden">
                  <div className="bg-gradient-to-r from-slate-900 to-indigo-900 px-5 py-4 flex items-center gap-3">
                    <PlayCircle className="w-5 h-5 text-indigo-300" />
                    <div>
                      <p className="font-bold text-white text-sm">Course Playlist</p>
                      <p className="text-indigo-300 text-xs">{videos.length} lesson{videos.length !== 1 ? "s" : ""}</p>
                    </div>
                  </div>
                  <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto">
                    {course.y_link && (
                      <button
                        onClick={() => setActiveVideoUrl(course.y_link)}
                        className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-all duration-150 cursor-pointer border-none ${
                          activeVideoUrl === course.y_link
                            ? "bg-indigo-50"
                            : "bg-white hover:bg-slate-50"
                        }`}
                      >
                        <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${
                          activeVideoUrl === course.y_link ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}>
                          <PlayCircle className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className={`text-sm font-semibold truncate ${activeVideoUrl === course.y_link ? "text-indigo-700" : "text-slate-800"}`}>
                            Course Overview
                          </p>
                        </div>
                      </button>
                    )}
                    {videos.map((v, idx) => {
                      const isActive = activeVideoUrl === v.videoUrl;
                      return (
                        <button
                          key={v.id}
                          onClick={() => setActiveVideoUrl(v.videoUrl)}
                          className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition-all duration-150 cursor-pointer border-none ${
                            isActive
                              ? "bg-indigo-50"
                              : "bg-white hover:bg-slate-50"
                          }`}
                        >
                          <div className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 ${
                            isActive ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                          }`}>
                            {isActive ? <PlayCircle className="w-3.5 h-3.5" /> : idx + 1}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className={`text-sm font-semibold truncate ${isActive ? "text-indigo-700" : "text-slate-800"}`}>
                              {v.title}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-3xl border border-slate-200/60 p-8 shadow-sm space-y-6">
                  <div>
                    <span className="bg-indigo-50 text-indigo-600 font-bold px-3 py-1 rounded-full text-xs uppercase tracking-wider">Active Module</span>
                    <h2 className="text-2xl font-extrabold text-slate-950 mt-3 leading-snug">{course.course_name}</h2>
                    <p className="text-slate-500 mt-2 text-sm">by <span className="font-semibold text-slate-700">{course.instructor}</span></p>
                  </div>
                  <div className="border-t border-slate-100 pt-6 space-y-4">
                    {[
                      { icon: Video, label: "Video Access", value: "YouTube Embed" },
                      { icon: Globe, label: "Language", value: "English / Hindi" },
                      { icon: Calendar, label: "Status", value: "Active", color: "text-emerald-600" },
                      { icon: Award, label: "Certificate", value: "Yes (On Completion)" },
                    ].map(({ icon: Icon, label, value, color }) => (
                      <div key={label} className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 flex items-center gap-2"><Icon className="w-4 h-4 text-indigo-500" />{label}</span>
                        <span className={`font-semibold ${color || "text-slate-800"}`}>{value}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-slate-100 pt-6">
                    <div className="bg-slate-50 rounded-2xl p-4 text-center">
                      <span className="text-xs text-slate-500 font-medium block mb-1">Course Price</span>
                      <span className="text-2xl font-black text-indigo-600">₹{course.price}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Tab: AI Assistant ── */}
        {activeTab === "ai" && (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-5 flex items-center gap-3">
                <div className="w-10 h-10 bg-white/20 rounded-2xl flex items-center justify-center">
                  <Bot className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="font-extrabold text-white text-base">AI Learning Assistant</p>
                  <p className="text-indigo-200 text-xs">Powered by Gemini · Always on</p>
                </div>
              </div>

              {/* Messages */}
              <div className="h-96 overflow-y-auto p-6 space-y-4 bg-slate-50">
                {aiMessages.length === 0 && (
                  <div className="text-center text-slate-400 text-sm mt-20">
                    <Bot className="w-12 h-12 mx-auto mb-3 text-indigo-200" />
                    Ask me anything about <strong>{course.course_name}</strong>
                  </div>
                )}
                {aiMessages.map((msg, i) => (
                  <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                    <div className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-indigo-600 text-white rounded-br-sm"
                        : "bg-white border border-slate-200 text-slate-800 rounded-bl-sm shadow-sm"
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
                {aiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-2 shadow-sm">
                      <div className="flex gap-1">
                        {[0, 1, 2].map((i) => (
                          <div key={i} className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                        ))}
                      </div>
                      <span className="text-xs text-slate-400">Thinking...</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Input */}
              <div className="p-4 border-t border-slate-100 flex gap-3">
                <input
                  value={aiInput}
                  onChange={(e) => setAiInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && sendAiMessage()}
                  placeholder="Ask a question about this course..."
                  className="flex-1 px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none focus:border-indigo-500 transition bg-white"
                />
                <button
                  onClick={sendAiMessage}
                  disabled={aiLoading || !aiInput.trim()}
                  className="w-11 h-11 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white rounded-xl flex items-center justify-center border-none cursor-pointer transition"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Assessment ── */}
        {activeTab === "quiz" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-8">
              <h2 className="text-2xl font-extrabold text-slate-900 mb-2 flex items-center gap-2">
                <HelpCircle className="w-7 h-7 text-indigo-600" />
                Final Assessment
              </h2>
              <p className="text-slate-500 text-sm mb-6">Score 60% or higher to unlock your completion certificate.</p>

              {/* Previous result banner */}
              {quizStatus?.attempted && (
                <div className={`p-4 rounded-2xl mb-6 border flex items-center gap-3 ${quizStatus.isPassed ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-amber-50 border-amber-100 text-amber-700"}`}>
                  <Award className="w-5 h-5 shrink-0" />
                  <span className="font-bold text-sm">
                    Best Score: {quizStatus.score}/{quizStatus.totalQuestions} ({Math.round((quizStatus.score / quizStatus.totalQuestions) * 100)}%)
                    {quizStatus.isPassed ? " — Passed! ✓" : " — Not Passed Yet"}
                  </span>
                </div>
              )}

              {/* Certificate download if passed */}
              {quizStatus?.isPassed && (
                <div className="mb-8 space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-emerald-50 border border-emerald-100 rounded-2xl">
                    <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0" />
                    <div>
                      <p className="font-bold text-emerald-800">Certificate Unlocked!</p>
                      <p className="text-emerald-700 text-sm">Download your PDF certificate of completion below.</p>
                    </div>
                  </div>
                  <button
                    onClick={downloadCertificate}
                    className="flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-2xl border-none cursor-pointer transition shadow-md text-sm"
                  >
                    <Award className="w-4 h-4" />
                    Download PDF Certificate
                  </button>
                  {/* Hidden certificate template for PDF */}
                  <div className="fixed -left-[9999px] top-0 opacity-0 pointer-events-none">
                    <CertificateTemplate ref={certRef} course={course} studentName={studentName} />
                  </div>
                </div>
              )}

              {/* Assessment result */}
              {assessmentResult && (
                <div className={`p-6 rounded-2xl mb-6 text-center border ${assessmentResult.isPassed ? "bg-emerald-50 border-emerald-100" : "bg-rose-50 border-rose-100"}`}>
                  <p className="text-4xl font-black mb-1" style={{ color: assessmentResult.isPassed ? "#059669" : "#e11d48" }}>
                    {assessmentResult.score}/{assessmentResult.totalQuestions}
                  </p>
                  <p className="text-lg font-bold mb-1" style={{ color: assessmentResult.isPassed ? "#059669" : "#e11d48" }}>
                    {assessmentResult.isPassed ? "🎉 Congratulations! You Passed!" : "Keep trying — you can do it!"}
                  </p>
                  <p className="text-sm text-slate-500">{Math.round(assessmentResult.percentage)}% score · {assessmentResult.isPassed ? "Certificate unlocked" : "Need 60% to pass"}</p>
                </div>
              )}

              {loadingQuiz ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : questions.length === 0 ? (
                <div className="text-center py-16 text-slate-400">
                  <HelpCircle className="w-12 h-12 mx-auto mb-3 text-slate-200" />
                  <p className="font-semibold">No assessment questions available for this course yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {questions.map((q, idx) => {
                    const questionId = q.Id || q.id;
                    const review = assessmentReviewByQuestion[questionId];
                    const selectedAnswer = answers[questionId];
                    const correctOption = review?.correctOption?.toUpperCase();

                    return (
                      <div key={questionId} className="border border-slate-200 rounded-2xl p-6 bg-slate-50/50">
                        <p className="font-bold text-slate-900 mb-4">Q{idx + 1}. {q.QuestionText || q.questionText}</p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {["A", "B", "C", "D"].map((opt) => {
                            const isSelected = selectedAnswer === opt;
                            const isCorrectOption = correctOption === opt;
                            const isWrongSelection = review && isSelected && !isCorrectOption;

                            return (
                              <button
                                key={opt}
                                onClick={() => setAnswers({ ...answers, [questionId]: opt })}
                                className={`w-full text-left px-4 py-3 rounded-xl text-sm font-semibold border-2 transition cursor-pointer ${
                                  isCorrectOption
                                    ? "border-emerald-500 bg-emerald-50 text-emerald-800"
                                    : isWrongSelection
                                      ? "border-rose-500 bg-rose-50 text-rose-800"
                                      : isSelected
                                        ? "border-indigo-600 bg-indigo-50 text-indigo-800"
                                        : "border-slate-200 bg-white text-slate-700 hover:border-indigo-300"
                                }`}
                              >
                                <span className={`font-black mr-2 ${isCorrectOption ? "text-emerald-600" : isWrongSelection ? "text-rose-600" : "text-indigo-600"}`}>{opt}.</span>
                                {q[`Option${opt}`] || q[`option${opt}`]}
                                {isCorrectOption && <span className="ml-2 text-xs font-black text-emerald-600">Correct</span>}
                                {isWrongSelection && <span className="ml-2 text-xs font-black text-rose-600">Your answer</span>}
                              </button>
                            );
                          })}
                        </div>
                        {review && (
                          <div className={`mt-4 px-4 py-3 rounded-xl text-sm font-bold border ${
                            selectedAnswer === correctOption
                              ? "bg-emerald-50 border-emerald-100 text-emerald-700"
                              : "bg-rose-50 border-rose-100 text-rose-700"
                          }`}>
                            {selectedAnswer === correctOption
                              ? `Current answer is correct: Option ${correctOption}`
                              : `Current answer: Option ${selectedAnswer || "not selected"}. Correct answer: Option ${correctOption}`}
                          </div>
                        )}
                      </div>
                    );
                  })}
                  <button
                    onClick={submitQuiz}
                    disabled={submittingQuiz || Object.keys(answers).length < questions.length}
                    className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold rounded-2xl border-none cursor-pointer transition text-sm shadow-md"
                  >
                    {submittingQuiz ? "Evaluating..." : `${assessmentResult ? "Resubmit" : "Submit"} Assessment (${Object.keys(answers).length}/${questions.length} answered)`}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Tab: Q&A Forum ── */}
        {activeTab === "qa" && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Post doubt */}
            {token && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                <h3 className="font-extrabold text-slate-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-indigo-600" />
                  Ask a Question
                </h3>
                <textarea
                  value={newQuestion}
                  onChange={(e) => setNewQuestion(e.target.value)}
                  placeholder="Describe your doubt or question in detail..."
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none resize-none h-24 focus:border-indigo-500 transition"
                />
                <div className="flex justify-end mt-3">
                  <button
                    onClick={postDoubt}
                    disabled={postingDoubt || !newQuestion.trim()}
                    className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition"
                  >
                    <Send className="w-4 h-4" />
                    {postingDoubt ? "Posting..." : "Post Question"}
                  </button>
                </div>
              </div>
            )}

            {/* Doubts list */}
            <div className="space-y-4">
              {doubts.length === 0 ? (
                <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  <MessageSquare className="w-12 h-12 mx-auto mb-3 text-slate-200" />
                  <p className="font-semibold">No questions yet — be the first to ask!</p>
                </div>
              ) : (
                doubts.map((d) => (
                  <div key={d.Id || d.id} className="bg-white border border-slate-200 rounded-2xl p-6 space-y-3 shadow-sm">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-xs font-extrabold shrink-0">
                        {(d.StudentName || "S")[0].toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs text-slate-400 font-semibold mb-1">{d.StudentName || "Student"} · {new Date(d.CreatedAt || d.createdAt).toLocaleDateString()}</p>
                        <p className="text-slate-900 font-semibold text-sm">{d.Question || d.question}</p>
                      </div>
                    </div>
                    {(d.Answer || d.answer) && (
                      <div className="ml-11 bg-indigo-50 border border-indigo-100 rounded-xl p-4 space-y-1">
                        <p className="text-xs text-indigo-600 font-bold uppercase tracking-wide">Instructor Answer</p>
                        <p className="text-sm text-slate-800 leading-relaxed">{d.Answer || d.answer}</p>
                      </div>
                    )}
                    {!(d.Answer || d.answer) && (
                      <div className="ml-11 text-xs text-amber-600 bg-amber-50 border border-amber-100 rounded-xl px-4 py-2 font-semibold">
                        Awaiting instructor reply...
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ── Tab: Reviews ── */}
        {activeTab === "feedback" && (
          <div className="max-w-3xl mx-auto space-y-6">
            {/* Rating summary */}
            {avgRating && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 flex items-center gap-6 shadow-sm">
                <div className="text-center">
                  <p className="text-5xl font-black text-slate-900">{avgRating}</p>
                  <div className="flex gap-0.5 mt-1 justify-center">
                    {[1,2,3,4,5].map((s) => (
                      <Star key={s} className={`w-4 h-4 ${parseFloat(avgRating) >= s ? "text-amber-400 fill-amber-400" : "text-slate-200"}`} />
                    ))}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">{feedbackList.length} reviews</p>
                </div>
                <div className="flex-1 space-y-1">
                  {[5,4,3,2,1].map((star) => {
                    const count = feedbackList.filter((f) => f.rating === star).length;
                    const pct = feedbackList.length ? (count / feedbackList.length) * 100 : 0;
                    return (
                      <div key={star} className="flex items-center gap-3 text-xs">
                        <span className="w-3 text-slate-500 font-bold">{star}</span>
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <div className="flex-1 bg-slate-100 rounded-full h-2">
                          <div className="h-2 bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-4 text-slate-400">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Submit feedback form */}
            {token && (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h3 className="font-extrabold text-slate-900 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400" />
                  Write a Review
                </h3>
                <div className="flex gap-2">
                  {[1,2,3,4,5].map((s) => (
                    <button
                      key={s}
                      onClick={() => setMyRating(s)}
                      className="border-none bg-transparent cursor-pointer p-0"
                    >
                      <Star className={`w-8 h-8 ${s <= myRating ? "text-amber-400 fill-amber-400" : "text-slate-200"} hover:text-amber-300 transition`} />
                    </button>
                  ))}
                </div>
                <textarea
                  value={myComment}
                  onChange={(e) => setMyComment(e.target.value)}
                  placeholder="Share your learning experience..."
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm outline-none resize-none h-20 focus:border-indigo-500 transition"
                />
                <button
                  onClick={submitFeedback}
                  disabled={submittingFeedback || !myComment.trim()}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 text-white font-bold rounded-xl text-sm border-none cursor-pointer transition"
                >
                  {submittingFeedback ? "Submitting..." : "Submit Review"}
                </button>
              </div>
            )}

            {/* Reviews list */}
            <div className="space-y-4">
              {feedbackList.length === 0 ? (
                <div className="text-center py-16 text-slate-400 border border-dashed border-slate-200 rounded-2xl">
                  <Star className="w-12 h-12 mx-auto mb-3 text-slate-200" />
                  <p className="font-semibold">No reviews yet — be the first!</p>
                </div>
              ) : (
                feedbackList.map((f) => (
                  <div key={f.id} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-extrabold">
                          {(f.Username || f.username || "A")[0].toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900 text-sm">{f.Username || f.username}</p>
                          <p className="text-xs text-slate-400">{new Date(f.CreatedAt || f.createdAt).toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex gap-0.5">
                        {[1,2,3,4,5].map((s) => (
                          <Star key={s} className={`w-4 h-4 ${(f.Rating || f.rating) >= s ? "text-amber-400 fill-amber-400" : "text-slate-200"}`} />
                        ))}
                      </div>
                    </div>
                    <p className="text-slate-700 text-sm leading-relaxed">{f.Comment || f.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Course;
