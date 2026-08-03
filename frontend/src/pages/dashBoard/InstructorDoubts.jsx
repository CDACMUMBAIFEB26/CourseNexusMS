import React, { useState, useEffect } from "react";
import { adminService } from "../../api/admin.service";
import { doubtService } from "../../api/doubt.service";
import { message } from "antd";
import { MessageSquare, Send, CheckCircle2 } from "lucide-react";

/**
 * What it does: Renders the InstructorDoubts React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function InstructorDoubts() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [doubts, setDoubts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [replyingId, setReplyingId] = useState(null);
  const [replyText, setReplyText] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchCourses();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCourseId) fetchDoubts(selectedCourseId);
    else setDoubts([]);
  }, [selectedCourseId]);

  /**
   * What it does: Handles the fetch courses workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const fetchCourses = async () => {
    try {
      const res = await adminService.getAllCourses();
      if (res.success) {
        // The backend scopes instructors to their own courses.
        setCourses(res.data);
        if (res.data.length > 0) setSelectedCourseId(res.data[0].course_id);
      }
    } catch {
      message.error("Failed to load courses");
    }
  };

  /**
   * What it does: Handles the fetch doubts workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const fetchDoubts = async (courseId) => {
    setLoading(true);
    try {
      const res = await doubtService.getCourseDoubts(courseId);
      if (res.success) setDoubts(res.data);
      else message.error(res.error);
    } catch {
      message.error("Failed to load doubts");
    } finally {
      setLoading(false);
    }
  };

  /**
   * What it does: Handles the handle reply workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleReply = async (doubtId) => {
    if (!replyText.trim()) {
      message.warning("Reply cannot be empty.");
      return;
    }
    setSending(true);
    try {
      const res = await doubtService.replyToDoubt(doubtId, replyText);
      if (res.success) {
        message.success("Reply posted successfully!");
        setReplyingId(null);
        setReplyText("");
        fetchDoubts(selectedCourseId);
      } else {
        message.error(res.error);
      }
    } catch {
      message.error("Failed to post reply");
    } finally {
      setSending(false);
    }
  };

  const pending = doubts.filter((d) => !(d.Answer || d.answer));
  const answered = doubts.filter((d) => (d.Answer || d.answer));
  /**
   * What it does: Handles the get doubt id workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const getDoubtId = (doubt) => doubt.Id || doubt.id;

  return (
    <div className="max-w-5xl mx-auto space-y-8 text-left">
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-br from-sky-50 to-indigo-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-indigo-700" />
            Student Doubts Inbox
          </h1>
          <p className="text-gray-600">Answer student questions across your active courses</p>
        </div>

        <div className="p-8 space-y-6">
          {/* Course selector */}
          <div className="max-w-md space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Filter by Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none bg-white font-medium text-slate-900"
            >
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>{c.course_name}</option>
              ))}
            </select>
          </div>

          {loading ? (
            <div className="flex justify-center py-10">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
            </div>
          ) : (
            <>
              {/* Unanswered section */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-rose-600 flex items-center gap-2">
                  <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse"></span>
                  Unanswered ({pending.length})
                </h3>
                {pending.length === 0 ? (
                  <div className="text-slate-500 text-sm py-4 border border-dashed border-slate-200 rounded-xl text-center">
                    No unanswered doubts — great job!
                  </div>
                ) : (
                  pending.map((doubt) => {
                    const doubtId = getDoubtId(doubt);

                    return (
                    <div key={doubtId} className="bg-white border border-rose-100 rounded-2xl p-5 space-y-3">
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1 flex-1">
                          <p className="text-xs text-slate-400 font-semibold">{doubt.StudentName || doubt.studentName || "Student"} · {new Date(doubt.CreatedAt || doubt.createdAt).toLocaleDateString()}</p>
                          <p className="font-semibold text-slate-900 text-sm">{doubt.Question || doubt.question}</p>
                        </div>
                      </div>
                      {replyingId === doubtId ? (
                        <div className="space-y-2">
                          <textarea
                            value={replyText}
                            onChange={(e) => setReplyText(e.target.value)}
                            placeholder="Write a detailed answer..."
                            className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none resize-none h-24 text-sm focus:border-indigo-500 transition"
                          />
                          <div className="flex gap-2 justify-end">
                            <button
                              onClick={() => { setReplyingId(null); setReplyText(""); }}
                              className="px-3.5 py-1.5 text-xs bg-white text-slate-600 border border-slate-200 rounded-lg font-bold cursor-pointer"
                            >
                              Cancel
                            </button>
                            <button
                              onClick={() => handleReply(doubtId)}
                              disabled={sending}
                              className="flex items-center gap-1.5 px-4 py-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-bold border-none cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              {sending ? "Sending..." : "Post Reply"}
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setReplyingId(doubtId)}
                          className="flex items-center gap-1.5 px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold transition border-none cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Answer this Doubt
                        </button>
                      )}
                    </div>
                    );
                  })
                )}
              </div>

              {/* Answered section */}
              {answered.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-emerald-600 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Answered ({answered.length})
                  </h3>
                  {answered.map((doubt) => (
                    <div key={getDoubtId(doubt)} className="bg-emerald-50/40 border border-emerald-100 rounded-2xl p-5 space-y-3">
                      <p className="text-xs text-slate-400 font-semibold">{doubt.StudentName || doubt.studentName || "Student"}</p>
                      <p className="font-semibold text-slate-700 text-sm">Q: {doubt.Question || doubt.question}</p>
                      <div className="bg-white border border-emerald-100 rounded-xl p-3 text-sm text-emerald-800">
                        <strong>Your Answer:</strong> {doubt.Answer || doubt.answer}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default InstructorDoubts;
