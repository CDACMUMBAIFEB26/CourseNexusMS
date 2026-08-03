import React, { useState, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../../Components/common/Navbar";
import { authService } from "../../api/auth.service";
import { UserPlus, CheckCircle2, Eye, EyeOff, Check, X } from "lucide-react";
import { matchesPattern, validationMessages, validationPatterns } from "../../utils/validation";

// ─── password strength ────────────────────────────────────────────────────────
/**
 * What it does: Handles the get password strength workflow used by this screen or
 * service.
 * How it works: It validates the current inputs or state, calls the needed service or
 * browser API, then updates React state so the UI reflects the result.
 */
function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "", color: "" };
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) return { score, label: "Weak", color: "bg-rose-500" };
  if (score === 3) return { score, label: "Fair", color: "bg-amber-400" };
  if (score === 4) return { score, label: "Good", color: "bg-blue-500" };
  return { score, label: "Strong", color: "bg-emerald-500" };
}

// ─── per-field state helper ───────────────────────────────────────────────────
/**
 * What it does: Handles the get field state workflow used by this screen or service.
 * How it works: It validates the current inputs or state, calls the needed service or
 * browser API, then updates React state so the UI reflects the result.
 */
function getFieldState(value, pattern, required = true) {
  const v = (value || "").trim();
  if (!v) return required ? "empty" : "valid";
  return matchesPattern(v, pattern) ? "valid" : "invalid";
}

// ─── reusable validated input ─────────────────────────────────────────────────
/**
 * What it does: Renders the ValidatedInput React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function ValidatedInput({
  id, label, type = "text", value, onChange, onBlur,
  touched, fieldState, errorMsg, placeholder, required, children
}) {
  const borderClass =
    !touched || fieldState === "empty"
      ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
      : fieldState === "valid"
      ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
      : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20";

  const showIcon = touched && fieldState !== "empty" && !children;

  return (
    <div className="space-y-1">
      {label && (
        <label htmlFor={id} className="block text-xs font-bold uppercase tracking-wider text-slate-700">
          {label}
        </label>
      )}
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
            className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 ${borderClass} ${showIcon ? "pr-10" : ""}`}
          />
        )}
        {showIcon && (
          <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${fieldState === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
            {fieldState === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
          </span>
        )}
      </div>
      {touched && fieldState === "invalid" && (
        <p className="text-xs text-rose-600 flex items-start gap-1 mt-0.5">
          <X className="w-3 h-3 mt-0.5 shrink-0" />
          {errorMsg}
        </p>
      )}
      {touched && fieldState === "valid" && (
        <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5">
          <Check className="w-3 h-3 shrink-0" />
          Looks good!
        </p>
      )}
    </div>
  );
}

// ─── password strength bar ────────────────────────────────────────────────────
/**
 * What it does: Renders the PasswordStrengthBar React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function PasswordStrengthBar({ password, touched }) {
  const { score, label, color } = getPasswordStrength(password);
  if (!touched || !password) return null;
  return (
    <div className="mt-2 space-y-1">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? color : "bg-slate-200"}`}
          />
        ))}
      </div>
      <p className={`text-xs font-semibold ${
        score <= 2 ? "text-rose-600" : score === 3 ? "text-amber-500" : score === 4 ? "text-blue-600" : "text-emerald-600"
      }`}>
        {label} password
      </p>
    </div>
  );
}

/**
 * What it does: Renders the RegistrationForm React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function RegistrationForm() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    mobileNumber: "",
    password: "",
    role: "ROLE_STUDENT",
    dob: "",
    gender: "",
    location: "",
    profession: "",
    linkedin_url: "",
    github_url: "",
  });

  // track which fields have been interacted with
  const [touched, setTouched] = useState({});

  /**
   * What it does: Handles the handle change workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  /**
   * What it does: Handles the handle blur workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleBlur = (name) => setTouched((t) => ({ ...t, [name]: true }));

  // live validation states per field
  const validity = useMemo(() => ({
    username: getFieldState(formData.username, validationPatterns.name, true),
    email: getFieldState(formData.email, validationPatterns.email, true),
    mobileNumber: getFieldState(formData.mobileNumber, validationPatterns.phone, true),
    password: matchesPattern(formData.password, validationPatterns.password) ? "valid" : formData.password ? "invalid" : "empty",
    location: getFieldState(formData.location, validationPatterns.location, false),
    profession: getFieldState(formData.profession, validationPatterns.profession, false),
    linkedin_url: getFieldState(formData.linkedin_url, validationPatterns.linkedInUrl, false),
    github_url: getFieldState(formData.github_url, validationPatterns.githubUrl, false),
  }), [formData]);

  /**
   * What it does: Handles the handle submit workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // mark all fields as touched on submit
    setTouched({
      username: true, email: true, mobileNumber: true, password: true,
      location: true, profession: true, linkedin_url: true, github_url: true,
    });

    const trimmed = {
      ...formData,
      username: formData.username.trim(),
      email: formData.email.trim(),
      mobileNumber: formData.mobileNumber.trim(),
      location: formData.location.trim(),
      profession: formData.profession.trim(),
      linkedin_url: formData.linkedin_url.trim(),
      github_url: formData.github_url.trim(),
    };

    if (!matchesPattern(trimmed.username, validationPatterns.name)) {
      setError(validationMessages.name); return;
    }
    if (!matchesPattern(trimmed.email, validationPatterns.email)) {
      setError(validationMessages.email); return;
    }
    if (!matchesPattern(trimmed.mobileNumber, validationPatterns.phone)) {
      setError(validationMessages.phone); return;
    }
    if (!matchesPattern(formData.password, validationPatterns.password)) {
      setError(validationMessages.password); return;
    }
    if (trimmed.location && !matchesPattern(trimmed.location, validationPatterns.location)) {
      setError(validationMessages.location); return;
    }
    if (trimmed.profession && !matchesPattern(trimmed.profession, validationPatterns.profession)) {
      setError(validationMessages.profession); return;
    }
    if (trimmed.linkedin_url && !matchesPattern(trimmed.linkedin_url, validationPatterns.linkedInUrl)) {
      setError(validationMessages.linkedInUrl); return;
    }
    if (trimmed.github_url && !matchesPattern(trimmed.github_url, validationPatterns.githubUrl)) {
      setError(validationMessages.githubUrl); return;
    }

    setIsLoading(true);
    try {
      const result = await authService.register({ ...trimmed, password: formData.password });
      if (result.success) {
        console.log("Registration successful!");
        navigate("/login", {
          state: { message: "Registration successful! Please sign in to continue." }
        });
      } else {
        setError(result.error || "Registration failed. Please verify your details.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      setError("An unexpected network error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  // helper: border class for selects / date (no icon)
  /**
   * What it does: Encapsulates the select border behavior in a named helper.
   * How it works: It receives the required values from the caller, performs the local
   * calculation or side effect, and returns the value or UI fragment needed by the
   * surrounding module.
   */
  const selectBorder = (name) => {
    if (!touched[name]) return "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20";
    const v = formData[name];
    if (!v) return "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20";
    return "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20";
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      <Navbar />
      
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Left Panel - Information (Desktop only) */}
        <div className="hidden lg:flex lg:w-[40%] bg-slate-950 relative overflow-hidden flex-col justify-between p-16 text-white">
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
            <h1 className="text-4xl font-black leading-tight mb-6">
              Join Our <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">
                Cohort Network
              </span>
            </h1>
            <p className="text-slate-400 text-base leading-relaxed mb-8">
              Start learning from industry experts and build real projects. Setup your account in less than two minutes.
            </p>

            <ul className="space-y-4">
              <li className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>Interactive hands-on sandbox curriculum</span>
              </li>
              <li className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>Mentorship &amp; peer review access</span>
              </li>
              <li className="flex items-center gap-3 text-slate-300 text-sm">
                <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0" />
                <span>Cryptographically verifiable badge credentials</span>
              </li>
            </ul>
          </div>

          <div className="relative z-10 text-slate-500 text-xs">
            © {new Date().getFullYear()} CourseNexus. All rights reserved.
          </div>
        </div>

        {/* Right Panel - Registration Form */}
        <div className="flex-1 flex items-center justify-center p-8 sm:p-12 md:p-16 bg-white overflow-y-auto">
          <div className="w-full max-w-3xl space-y-8 my-8">
            <div>
              <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Create your account</h2>
              <p className="text-slate-500 mt-2">Fill in your information to register for the platform</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
              {/* ── Section 1: Credentials & Identity ── */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 border-b border-slate-100 pb-2">
                  1. Credentials &amp; Identity
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Full Name */}
                  <ValidatedInput
                    id="reg-username"
                    label={<>Full Name <span className="text-rose-500">*</span></>}
                    value={formData.username}
                    onChange={handleChange}
                    onBlur={() => handleBlur("username")}
                    touched={touched.username}
                    fieldState={validity.username}
                    errorMsg={validationMessages.name}
                    placeholder="John Doe"
                    required
                  >
                    {/* override: name attribute needed */}
                    <input
                      id="reg-username"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      onBlur={() => handleBlur("username")}
                      required
                      placeholder="John Doe"
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                        !touched.username || validity.username === "empty"
                          ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                          : validity.username === "valid"
                          ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                          : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                      }`}
                    />
                    {touched.username && validity.username !== "empty" && (
                      <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.username === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                        {validity.username === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                      </span>
                    )}
                  </ValidatedInput>

                  {/* Email */}
                  <div className="space-y-1">
                    <label htmlFor="reg-email" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Email Address <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <input
                        id="reg-email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleChange}
                        onBlur={() => handleBlur("email")}
                        required
                        placeholder="john@example.com"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                          !touched.email || validity.email === "empty"
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.email === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        }`}
                      />
                      {touched.email && validity.email !== "empty" && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.email === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                          {validity.email === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    {touched.email && validity.email === "invalid" && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5"><X className="w-3 h-3 shrink-0" />{validationMessages.email}</p>
                    )}
                    {touched.email && validity.email === "valid" && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>

                  {/* Phone */}
                  <div className="space-y-1">
                    <label htmlFor="reg-phone" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Phone Number <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <input
                        id="reg-phone"
                        name="mobileNumber"
                        type="tel"
                        value={formData.mobileNumber}
                        onChange={handleChange}
                        onBlur={() => handleBlur("mobileNumber")}
                        required
                        placeholder="10 digit number"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                          !touched.mobileNumber || validity.mobileNumber === "empty"
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.mobileNumber === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        }`}
                      />
                      {touched.mobileNumber && validity.mobileNumber !== "empty" && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.mobileNumber === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                          {validity.mobileNumber === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    {touched.mobileNumber && validity.mobileNumber === "invalid" && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5"><X className="w-3 h-3 shrink-0" />{validationMessages.phone}</p>
                    )}
                    {touched.mobileNumber && validity.mobileNumber === "valid" && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>

                  {/* Password */}
                  <div className="space-y-1">
                    <label htmlFor="reg-password" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Password <span className="text-rose-500">*</span></label>
                    <div className="relative">
                      <input
                        id="reg-password"
                        name="password"
                        type={showPassword ? "text" : "password"}
                        value={formData.password}
                        onChange={handleChange}
                        onBlur={() => handleBlur("password")}
                        required
                        placeholder="Minimum 8 characters"
                        className={`w-full pl-4 pr-12 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 ${
                          !touched.password || validity.password === "empty"
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.password === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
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
                    {/* Password strength bar */}
                    <PasswordStrengthBar password={formData.password} touched={touched.password} />
                    {touched.password && validity.password === "invalid" && (
                      <p className="text-xs text-rose-600 flex items-start gap-1 mt-0.5"><X className="w-3 h-3 mt-0.5 shrink-0" />{validationMessages.password}</p>
                    )}
                  </div>

                  {/* Role */}
                  <div className="space-y-1">
                    <label htmlFor="reg-role" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Role / Profile Type <span className="text-rose-500">*</span></label>
                    <select
                      id="reg-role"
                      name="role"
                      value={formData.role}
                      onChange={handleChange}
                      onBlur={() => handleBlur("role")}
                      required
                      className={`w-full px-4 py-3.5 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all bg-white ${selectBorder("role")}`}
                    >
                      <option value="ROLE_STUDENT">Student</option>
                      <option value="ROLE_INSTRUCTOR">Instructor (Course Creator)</option>
                      <option value="ROLE_VERIFIER">Verifier (Quality Auditor)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* ── Section 2: Personal Details ── */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 border-b border-slate-100 pb-2">
                  2. Personal Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* DOB */}
                  <div className="space-y-1">
                    <label htmlFor="reg-dob" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Date of Birth</label>
                    <input
                      id="reg-dob"
                      name="dob"
                      type="date"
                      value={formData.dob}
                      onChange={handleChange}
                      onBlur={() => handleBlur("dob")}
                      className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-950 transition-all bg-white ${selectBorder("dob")}`}
                    />
                    {touched.dob && formData.dob && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>

                  {/* Gender */}
                  <div className="space-y-1">
                    <label htmlFor="reg-gender" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Gender</label>
                    <select
                      id="reg-gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      onBlur={() => handleBlur("gender")}
                      className={`w-full px-4 py-3.5 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all bg-white ${selectBorder("gender")}`}
                    >
                      <option value="">Select Gender</option>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                      <option value="Prefer not to say">Prefer not to say</option>
                    </select>
                    {touched.gender && formData.gender && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Section 3: Professional Details ── */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 border-b border-slate-100 pb-2">
                  3. Professional Details
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Location */}
                  <div className="space-y-1">
                    <label htmlFor="reg-location" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Location</label>
                    <div className="relative">
                      <input
                        id="reg-location"
                        name="location"
                        value={formData.location}
                        onChange={handleChange}
                        onBlur={() => handleBlur("location")}
                        placeholder="e.g. Pune, India"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                          !touched.location || !formData.location
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.location === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        }`}
                      />
                      {touched.location && formData.location && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.location === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                          {validity.location === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    {touched.location && validity.location === "invalid" && formData.location && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5"><X className="w-3 h-3 shrink-0" />{validationMessages.location}</p>
                    )}
                    {touched.location && validity.location === "valid" && formData.location && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>

                  {/* Profession */}
                  <div className="space-y-1">
                    <label htmlFor="reg-profession" className="block text-xs font-bold uppercase tracking-wider text-slate-700">Profession</label>
                    <div className="relative">
                      <input
                        id="reg-profession"
                        name="profession"
                        value={formData.profession}
                        onChange={handleChange}
                        onBlur={() => handleBlur("profession")}
                        placeholder="e.g. Student, Developer"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                          !touched.profession || !formData.profession
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.profession === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        }`}
                      />
                      {touched.profession && formData.profession && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.profession === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                          {validity.profession === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    {touched.profession && validity.profession === "invalid" && formData.profession && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5"><X className="w-3 h-3 shrink-0" />{validationMessages.profession}</p>
                    )}
                    {touched.profession && validity.profession === "valid" && formData.profession && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* ── Section 4: Portfolios & Socials ── */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600 border-b border-slate-100 pb-2">
                  4. Portfolios &amp; Socials
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* LinkedIn */}
                  <div className="space-y-1">
                    <label htmlFor="reg-linkedin" className="block text-xs font-bold uppercase tracking-wider text-slate-700">LinkedIn URL</label>
                    <div className="relative">
                      <input
                        id="reg-linkedin"
                        name="linkedin_url"
                        value={formData.linkedin_url}
                        onChange={handleChange}
                        onBlur={() => handleBlur("linkedin_url")}
                        placeholder="https://linkedin.com/in/username"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                          !touched.linkedin_url || !formData.linkedin_url
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.linkedin_url === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        }`}
                      />
                      {touched.linkedin_url && formData.linkedin_url && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.linkedin_url === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                          {validity.linkedin_url === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    {touched.linkedin_url && validity.linkedin_url === "invalid" && formData.linkedin_url && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5"><X className="w-3 h-3 shrink-0" />{validationMessages.linkedInUrl}</p>
                    )}
                    {touched.linkedin_url && validity.linkedin_url === "valid" && formData.linkedin_url && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>

                  {/* GitHub */}
                  <div className="space-y-1">
                    <label htmlFor="reg-github" className="block text-xs font-bold uppercase tracking-wider text-slate-700">GitHub URL</label>
                    <div className="relative">
                      <input
                        id="reg-github"
                        name="github_url"
                        value={formData.github_url}
                        onChange={handleChange}
                        onBlur={() => handleBlur("github_url")}
                        placeholder="https://github.com/username"
                        className={`w-full px-4 py-3 border rounded-xl focus:ring-2 outline-none text-slate-900 transition-all placeholder:text-slate-400 pr-10 ${
                          !touched.github_url || !formData.github_url
                            ? "border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20"
                            : validity.github_url === "valid"
                            ? "border-emerald-400 focus:border-emerald-500 focus:ring-emerald-500/20"
                            : "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20"
                        }`}
                      />
                      {touched.github_url && formData.github_url && (
                        <span className={`absolute right-3 top-1/2 -translate-y-1/2 ${validity.github_url === "valid" ? "text-emerald-500" : "text-rose-500"}`}>
                          {validity.github_url === "valid" ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
                        </span>
                      )}
                    </div>
                    {touched.github_url && validity.github_url === "invalid" && formData.github_url && (
                      <p className="text-xs text-rose-600 flex items-center gap-1 mt-0.5"><X className="w-3 h-3 shrink-0" />{validationMessages.githubUrl}</p>
                    )}
                    {touched.github_url && validity.github_url === "valid" && formData.github_url && (
                      <p className="text-xs text-emerald-600 flex items-center gap-1 mt-0.5"><Check className="w-3 h-3 shrink-0" />Looks good!</p>
                    )}
                  </div>
                </div>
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
                    Registering...
                  </>
                ) : (
                  <>
                    <UserPlus className="w-5 h-5" />
                    Register Account
                  </>
                )}
              </button>
            </form>

            <div className="text-center pt-4 border-t border-slate-100">
              <p className="text-slate-600">
                Already have an account?{" "}
                <Link to="/login" className="text-indigo-600 font-bold hover:text-indigo-800 transition">
                  Sign in instead
                </Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default RegistrationForm;
