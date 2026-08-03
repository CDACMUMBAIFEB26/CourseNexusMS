import { useState } from "react";
import Courses from "./DCourses";
import Dashboard from "./Dashboard";
import SideBar from "./SideBar";
import Users from "./DUsers";
import VerifierQueue from "./VerifierQueue";
import InstructorAssessments from "./InstructorAssessments";
import InstructorDoubts from "./InstructorDoubts";
import { authService } from "../../api/auth.service";
import { Eye, EyeOff } from "lucide-react";

/**
 * What it does: Renders the AdminDashboard React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function AdminDashboard() {
  const role = localStorage.getItem("role");
  const [current, setCurrent] = useState("dashboard");

  const isAuth = !!(localStorage.getItem("token") &&
    (role === "ROLE_ADMIN" || role === "ROLE_INSTRUCTOR" || role === "ROLE_VERIFIER"));

  const [isAuthenticated, setIsAuthenticated] = useState(isAuth);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  /**
   * What it does: Handles the handle logout workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleLogout = async () => {
    await authService.logout();
    setIsAuthenticated(false);
  };

  /**
   * What it does: Encapsulates the render content behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const renderContent = () => {
    switch (current) {
      case "dashboard":
        return <Dashboard isAuthenticated={isAuthenticated} />;
      case "user":
        return <Users />;
      case "courses":
        return <Courses />;
      case "verification":
        return <VerifierQueue />;
      case "assessments":
        return <InstructorAssessments />;
      case "doubts":
        return <InstructorDoubts />;
      default:
        return <Dashboard isAuthenticated={isAuthenticated} />;
    }
  };

  /**
   * What it does: Handles the handle login workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    const result = await authService.login(email, password);
    const allowedRoles = ["ROLE_ADMIN", "ROLE_INSTRUCTOR", "ROLE_VERIFIER"];

    if (result.success && allowedRoles.includes(result.user.role)) {
      setIsAuthenticated(true);
      setError("");
    } else if (result.success) {
      setError("You are not authorized to access this workspace.");
    } else {
      setError(result.error || "Invalid username or password");
    }
  };

  return (
    <div className="flex min-h-screen">
      <SideBar current={current} onSelect={setCurrent} onLogout={handleLogout} />
      <section className="flex-1 bg-gradient-to-br from-slate-50 via-indigo-50 to-purple-100 transition-all duration-300">
        <main className="p-8 font-poppins">{renderContent()}</main>
      </section>

      {!isAuthenticated && (
        <div className="fixed inset-0 flex items-center justify-center bg-slate-950/80 backdrop-blur-md z-[1000]">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl p-8 w-full max-w-md text-white relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl"></div>
            <div className="text-center mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center mx-auto mb-4 border border-indigo-500/20">
                <i className="bx bxs-lock-open-alt text-2xl" />
              </div>
              <h2 className="text-2xl font-extrabold tracking-tight">CourseNexus Workspace</h2>
              <p className="text-slate-500 text-sm mt-1">Sign in as Admin, Instructor, or Verifier</p>
            </div>
            <form onSubmit={handleLogin} className="space-y-5 relative z-10">
              <div className="space-y-1 text-left">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition"
                  placeholder="your@email.com"
                  required
                />
              </div>
              <div className="space-y-1 text-left">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-4 pr-12 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white placeholder-slate-600 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 outline-none transition"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition border-none bg-transparent cursor-pointer p-0"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>
              </div>
              {error && (
                <div className="bg-rose-500/5 border border-rose-500/10 rounded-xl p-3 text-rose-400 text-sm font-semibold">
                  {error}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-3.5 rounded-xl font-bold text-sm text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/10 transition border-none cursor-pointer"
              >
                Sign In to Workspace
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
