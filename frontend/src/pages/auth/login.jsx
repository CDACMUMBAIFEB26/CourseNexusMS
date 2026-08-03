import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../Components/common/Navbar";
import { authService } from "../../api/auth.service";
import { LogIn, CheckCircle2, Eye, EyeOff, Check, X } from "lucide-react";
import { matchesPattern, validationMessages, validationPatterns } from "../../utils/validation";

// ─── helper: per-field validation state ─────────────────────────────────────
/**
 * What it does: Handles the get field state workflow used by this screen or service.
 * How it works: It validates the current inputs or state, calls the needed service or
 * browser API, then updates React state so the UI reflects the result.
 */
function getFieldState(value, pattern, required = true) {
  if (!value) return required ? "empty" : "valid";
  return matchesPattern(value, pattern) ? "valid" : "invalid";
}

// ─── styled input wrapper with live feedback ─────────────────────────────────
/**
 * What it does: Renders the ValidatedInput React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function ValidatedInput({ id, label, type = "text", value, onChange, onBlur, touched, fieldState, errorMsg, placeholder, children, required }) {
  const borderClass =
    !touched || fieldState === "empty"
      ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
      : fieldState === "valid"
      ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
      : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20";

  const iconColor = fieldState === "valid" ? "text-emerald-500" : "text-rose-500";

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-slate-700">
        {label}
      </label>
      <div className="relative">
        {children ? (
          children
        ) : (
          <input
            id={id}
            type={type}
            value={value}
            onChange={onChange}
            onBlur={onBlur}
            required={required}
            placeholder={placeholder}
            className={`w-full px-4 py-3.5 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 ${borderClass} ${touched && fieldState !== "empty" ? "pr-10" : ""}`}
          />
        )}
        {/* status icon — only after touching */}
        {touched && fieldState !== "empty" && !children && (
          <span className={`absolute right-4 top-1/2 -translate-y-1/2 ${iconColor}`}>
            {fieldState === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </span>
        )}
      </div>
      {touched && fieldState === "invalid" && (
        <p className="text-xs text-rose-600 mt-1 flex items-center gap-1">
          <X className="w-3 h-3 shrink-0" />
          {errorMsg}
        </p>
      )}
      {touched && fieldState === "valid" && (
        <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
          <Check className="w-3 h-3 shrink-0" />
          Looks good!
        </p>
      )}
    </div>
  );
}

/**
 * What it does: Renders the Login React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const navigate = useNavigate();

  const emailState = getFieldState(email, validationPatterns.email);
  const passwordState = password ? "valid" : "empty"; // login: just non-empty check

  /**
   * What it does: Handles the handle blur workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleBlur = (field) => setTouched((t) => ({ ...t, [field]: true }));

  /**
   * What it does: Handles the login workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const login = async (e) => {
    e.preventDefault();
    setError("");
    // mark all touched on submit attempt
    setTouched({ email: true, password: true });

    if (!matchesPattern(email, validationPatterns.email)) {
      setError(validationMessages.email);
      return;
    }

    if (!password.trim()) {
      setError("Password is required.");
      return;
    }

    setIsLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result.success) {
        const role = result.user?.role;
        if (role === "ROLE_ADMIN" || role === "ROLE_INSTRUCTOR" || role === "ROLE_VERIFIER") {
          navigate("/admin");
        } else {
          navigate("/courses");
        }
      } else {
        setError(result.error || "Login failed. Please verify your credentials.");
      }
    } catch (err) {
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      <Navbar />
      
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Panel: Hero Graphics (Desktop only) */}
        <div className="hidden lg:flex lg:w-1/2 bg-slate-950 relative overflow-hidden flex-col justify-between p-16 text-white">
          {/* Background glowing decorations */}
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-600/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[100px] -ml-32 -mb-32"></div>
          
          <div className="relative z-10 flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
              <span className="text-white font-black text-sm">C</span>
            </div>
            <span className="text-lg font-bold tracking-tight">CourseNexus</span>
          </div>

          <div className="relative z-10 my-auto max-w-md">
            <h1 className="text-4xl md:text-5xl font-black leading-tight mb-6">
              Empower Your <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
                Career Journey
              </span>
            </h1>
            <p className="text-slate-400 text-lg leading-relaxed mb-8">
              Log in to access your customized learning space, resume your courses, and connect with your cohort peers.
            </p>

            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>Access to 50+ Premium Technical Modules</span>
              </li>
              <li className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>Personalized Career and Portfolio Dashboard</span>
              </li>
              <li className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>Verified Cryptographic Completion Badges</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 text-slate-500 text-xs">
            © {new Date().getFullYear()} CourseNexus. All rights reserved.
          </div>
        </div>

        {/* Right Panel: Form */}
        <div className="flex-1 flex items-center justify-center p-8 sm:p-12 md:p-16 lg:p-20 bg-white">
          <div className="w-full max-w-md space-y-8">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Welcome back</h2>
              <p className="text-slate-500 mt-2">Enter your email and password to access your dashboard</p>
            </div>

            <form onSubmit={login} className="space-y-6">
              {/* Email */}
              <ValidatedInput
                id="login-email"
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => handleBlur("email")}
                touched={touched.email}
                fieldState={emailState}
                errorMsg={validationMessages.email}
                placeholder="name@company.com"
                required
              />

              {/* Password */}
              <div className="space-y-1">
                <label htmlFor="login-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Password</label>
                <div className="relative">
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => handleBlur("password")}
                    required
                    placeholder="••••••••"
                    className={`w-full pl-4 pr-12 py-3.5 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 ${
                      !touched.password || passwordState === "empty"
                        ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                        : "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                    }`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition border-none bg-transparent cursor-pointer p-0"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {touched.password && passwordState === "valid" && (
                  <p className="text-xs text-emerald-600 mt-1 flex items-center gap-1">
                    <Check className="w-3 h-3 shrink-0" />
                    Looks good!
                  </p>
                )}
              </div>

              {error && (
                <div className="bg-rose-50 border border-rose-100 rounded-xl p-4 text-rose-700 text-sm font-semibold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-95 text-white font-bold text-base transition-all duration-200 shadow-md shadow-indigo-600/10 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Signing in...
                  </>
                ) : (
                  <>
                    <LogIn className="w-5 h-5" />
                    Sign In
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-4 border-t border-slate-100">
              <p className="text-slate-600">
                Don't have an account?{" "}
                <Link to="/register" className="text-indigo-600 font-bold hover:text-indigo-800 transition">
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
