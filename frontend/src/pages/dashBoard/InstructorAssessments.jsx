import React, { useState, useEffect } from "react";
import { adminService } from "../../api/admin.service";
import { assessmentService } from "../../api/assessment.service";
import { message } from "antd";
import { PlusCircle, Trash2, HelpCircle, FileText } from "lucide-react";

/**
 * What it does: Renders the InstructorAssessments React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function InstructorAssessments() {
  const [courses, setCourses] = useState([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingQuestions, setLoadingQuestions] = useState(false);

  // New question form state
  const [newQuestion, setNewQuestion] = useState({
    questionText: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOption: "A",
  });

  useEffect(() => {
    fetchCourses();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCourseId) {
      fetchQuestions(selectedCourseId);
    } else {
      setQuestions([]);
    }
  }, [selectedCourseId]);

  /**
   * What it does: Handles the fetch courses workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const fetchCourses = async () => {
    setLoadingCourses(true);
    try {
      const res = await adminService.getAllCourses();
      if (res.success) {
        // The backend already returns only the signed-in instructor's courses.
        setCourses(res.data);
        if (res.data.length > 0) {
          setSelectedCourseId(res.data[0].course_id);
        }
      }
    } catch {
      message.error("Failed to load courses");
    } finally {
      setLoadingCourses(false);
    }
  };

  /**
   * What it does: Handles the fetch questions workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const fetchQuestions = async (courseId) => {
    setLoadingQuestions(true);
    try {
      const res = await assessmentService.getQuestions(courseId);
      if (res.success) {
        setQuestions(res.data);
      } else {
        message.error(res.error);
      }
    } catch {
      message.error("Failed to load questions");
    } finally {
      setLoadingQuestions(false);
    }
  };

  /**
   * What it does: Handles the handle input change workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewQuestion({ ...newQuestion, [name]: value });
  };

  /**
   * What it does: Handles the handle add question workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!selectedCourseId) {
      message.warning("Please select a course first.");
      return;
    }

    if (
      !newQuestion.questionText.trim() ||
      !newQuestion.optionA.trim() ||
      !newQuestion.optionB.trim() ||
      !newQuestion.optionC.trim() ||
      !newQuestion.optionD.trim()
    ) {
      message.warning("All question and options fields are required.");
      return;
    }

    try {
      const payload = {
        courseId: parseInt(selectedCourseId),
        ...newQuestion,
      };

      const res = await assessmentService.addQuestion(payload);
      if (res.success) {
        message.success("MCQ question added successfully!");
        setNewQuestion({
          questionText: "",
          optionA: "",
          optionB: "",
          optionC: "",
          optionD: "",
          correctOption: "A",
        });
        fetchQuestions(selectedCourseId);
      } else {
        message.error(res.error);
      }
    } catch {
      message.error("Failed to add question");
    }
  };

  /**
   * What it does: Handles the handle delete question workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleDeleteQuestion = async (qId) => {
    try {
      const res = await assessmentService.deleteQuestion(qId);
      if (res.success) {
        message.success("Question deleted.");
        fetchQuestions(selectedCourseId);
      } else {
        message.error(res.error);
      }
    } catch {
      message.error("Error deleting question");
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 text-left">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="px-8 py-6 border-b border-gray-100 bg-gradient-to-br from-indigo-100 to-purple-100">
          <h1 className="text-3xl font-bold text-gray-900 mb-1 flex items-center gap-2">
            <HelpCircle className="w-8 h-8 text-indigo-700" />
            MCQ Assessment Builder
          </h1>
          <p className="text-gray-600">Design final assessments for students to verify course completion status</p>
        </div>

        <div className="p-8 space-y-6">
          {/* Select Course */}
          <div className="max-w-md space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Select Active Course</label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none bg-white font-medium text-slate-900"
              disabled={loadingCourses}
            >
              {courses.map((c) => (
                <option key={c.course_id} value={c.course_id}>
                  {c.course_name}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left side: Add question form */}
            <div className="lg:col-span-5 bg-slate-50 border border-slate-200 rounded-2xl p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-600" />
                Add New Question
              </h3>

              <form onSubmit={handleAddQuestion} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Question Text</label>
                  <textarea
                    name="questionText"
                    value={newQuestion.questionText}
                    onChange={handleInputChange}
                    placeholder="Enter the question query..."
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none resize-none h-20 text-sm text-slate-900 focus:border-indigo-500 transition"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Option A</label>
                    <input
                      name="optionA"
                      value={newQuestion.optionA}
                      onChange={handleInputChange}
                      placeholder="Option A"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-xs text-slate-900 focus:border-indigo-500 transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Option B</label>
                    <input
                      name="optionB"
                      value={newQuestion.optionB}
                      onChange={handleInputChange}
                      placeholder="Option B"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-xs text-slate-900 focus:border-indigo-500 transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Option C</label>
                    <input
                      name="optionC"
                      value={newQuestion.optionC}
                      onChange={handleInputChange}
                      placeholder="Option C"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-xs text-slate-900 focus:border-indigo-500 transition"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Option D</label>
                    <input
                      name="optionD"
                      value={newQuestion.optionD}
                      onChange={handleInputChange}
                      placeholder="Option D"
                      className="w-full px-4 py-2.5 border border-slate-200 rounded-xl outline-none text-xs text-slate-900 focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">Correct Option key</label>
                  <select
                    name="correctOption"
                    value={newQuestion.correctOption}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl outline-none bg-white text-sm text-slate-900 font-bold"
                  >
                    <option value="A">Option A</option>
                    <option value="B">Option B</option>
                    <option value="C">Option C</option>
                    <option value="D">Option D</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-md transition border-none cursor-pointer"
                >
                  Create MCQ Question
                </button>
              </form>
            </div>

            {/* Right side: Questions queue */}
            <div className="lg:col-span-7 space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <FileText className="w-5 h-5 text-indigo-600" />
                Current Questions ({questions.length})
              </h3>

              {loadingQuestions ? (
                <div className="flex justify-center items-center py-10">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                </div>
              ) : questions.length === 0 ? (
                <div className="border border-dashed border-slate-200 rounded-2xl py-12 text-center text-slate-500">
                  No questions created for this course yet. Students require at least 1 question to complete.
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {questions.map((q, idx) => (
                    <div
                      key={q.id}
                      className="bg-white border border-slate-200 rounded-xl p-5 hover:shadow-sm transition relative"
                    >
                      <button
                        onClick={() => handleDeleteQuestion(q.id)}
                        className="absolute top-4 right-4 text-slate-400 hover:text-rose-600 transition border-none bg-transparent cursor-pointer"
                      >
                        <Trash2 className="w-4.5 h-4.5" />
                      </button>

                      <p className="font-bold text-slate-900 pr-8">
                        Q{idx + 1}. {q.questionText}
                      </p>

                      <div className="grid grid-cols-2 gap-2 mt-4 text-xs">
                        <span className={`p-2 rounded-lg ${q.correctOption === "A" ? "bg-emerald-50 text-emerald-700 font-bold border border-emerald-100" : "bg-slate-50 text-slate-600"}`}>
                          A. {q.optionA}
                        </span>
                        <span className={`p-2 rounded-lg ${q.correctOption === "B" ? "bg-emerald-50 text-emerald-700 font-bold border border-emerald-100" : "bg-slate-50 text-slate-600"}`}>
                          B. {q.optionB}
                        </span>
                        <span className={`p-2 rounded-lg ${q.correctOption === "C" ? "bg-emerald-50 text-emerald-700 font-bold border border-emerald-100" : "bg-slate-50 text-slate-600"}`}>
                          C. {q.optionC}
                        </span>
                        <span className={`p-2 rounded-lg ${q.correctOption === "D" ? "bg-emerald-50 text-emerald-700 font-bold border border-emerald-100" : "bg-slate-50 text-slate-600"}`}>
                          D. {q.optionD}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default InstructorAssessments;
