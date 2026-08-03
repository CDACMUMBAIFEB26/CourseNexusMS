import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUser, faChalkboardUser, faBars, faTimes } from "@fortawesome/free-solid-svg-icons";
import { authService } from "../../api/auth.service";

/**
 * What it does: Renders the Navbar React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Navbar(props) {
  const activePage = props.page;
  const navigate = useNavigate();
  const isAuthenticated = authService.isUserAuthenticated();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  /**
   * What it does: Handles the handle log out workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleLogOut = async () => {
    await authService.logout();
    navigate("/login");
  };

  const navLinks = [
    { key: "home", label: "Home", path: "/" },
    { key: "courses", label: "Courses", path: "/courses" },
    { key: "about", label: "About Us", path: "/about" },
    { key: "contact", label: "Contact Us", path: "/contact" }
  ];

  return (
    <header className="sticky top-0 w-full bg-white/80 backdrop-blur-md border-b border-slate-150/80 z-[1000] transition-all duration-300">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 group no-underline">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <span className="text-white font-black text-lg">C</span>
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 bg-clip-text text-transparent tracking-tight">
            CourseNexus
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const isActive = activePage === link.key;
            return (
              <Link
                key={link.key}
                to={link.path}
                className={`text-sm font-semibold transition-all duration-200 no-underline relative py-1.5 ${
                  isActive
                    ? "text-indigo-600"
                    : "text-slate-600 hover:text-indigo-600"
                }`}
              >
                {link.label}
                {isActive && (
                  <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-full animate-scaleIn"></span>
                )}
              </Link>
            );
          })}

          {isAuthenticated && (
            <Link
              to="/profile"
              className={`text-sm font-semibold transition-all duration-200 no-underline flex items-center gap-1.5 py-1.5 relative ${
                activePage === "profile" ? "text-indigo-600" : "text-slate-600 hover:text-indigo-600"
              }`}
            >
              <FontAwesomeIcon icon={faUser} className="text-xs opacity-80" />
              Profile
              {activePage === "profile" && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-full"></span>
              )}
            </Link>
          )}

          {isAuthenticated && (
            <Link
              to="/learnings"
              className={`text-sm font-semibold transition-all duration-200 no-underline flex items-center gap-1.5 py-1.5 relative ${
                activePage === "learnings" ? "text-indigo-600" : "text-slate-600 hover:text-indigo-600"
              }`}
            >
              <FontAwesomeIcon icon={faChalkboardUser} className="text-xs opacity-80" />
              Learnings
              {activePage === "learnings" && (
                <span className="absolute bottom-0 left-0 w-full h-0.5 bg-indigo-600 rounded-full"></span>
              )}
            </Link>
          )}
        </nav>

        {/* Action Button */}
        <div className="hidden md:flex items-center">
          {isAuthenticated ? (
            <button
              onClick={handleLogOut}
              className="px-5 py-2.5 rounded-xl border border-rose-200 bg-rose-50/50 hover:bg-rose-100/60 text-rose-600 text-sm font-bold shadow-sm transition duration-200"
            >
              Sign Out
            </button>
          ) : (
            <button
              onClick={() => navigate("/login")}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold shadow-md hover:shadow-lg transition duration-200 transform hover:-translate-y-0.5"
            >
              Get Started
            </button>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="md:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-50 transition"
        >
          <FontAwesomeIcon icon={isMobileMenuOpen ? faTimes : faBars} className="text-xl" />
        </button>
      </div>

      {/* Mobile Drawer */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white/95 backdrop-blur-md px-6 py-6 flex flex-col gap-5 shadow-inner">
          {navLinks.map((link) => (
            <Link
              key={link.key}
              to={link.path}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-base font-semibold no-underline block py-2 border-b border-slate-50 ${
                activePage === link.key ? "text-indigo-600" : "text-slate-700"
              }`}
            >
              {link.label}
            </Link>
          ))}

          {isAuthenticated && (
            <Link
              to="/profile"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-base font-semibold no-underline block py-2 border-b border-slate-50 ${
                activePage === "profile" ? "text-indigo-600" : "text-slate-700"
              }`}
            >
              Profile
            </Link>
          )}

          {isAuthenticated && (
            <Link
              to="/learnings"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`text-base font-semibold no-underline block py-2 border-b border-slate-50 ${
                activePage === "learnings" ? "text-indigo-600" : "text-slate-700"
              }`}
            >
              Learnings
            </Link>
          )}

          <div className="pt-4">
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleLogOut();
                }}
                className="w-full py-3.5 rounded-xl border border-rose-200 bg-rose-50 text-rose-600 font-bold transition"
              >
                Sign Out
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  navigate("/login");
                }}
                className="w-full py-3.5 rounded-xl bg-indigo-600 text-white font-bold shadow-lg shadow-indigo-600/20 transition"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Navbar;