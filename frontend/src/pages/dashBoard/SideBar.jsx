import img1 from "../../assets/images/user.png";

/**
 * What it does: Renders the SideBar React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function SideBar({ current, onSelect, onLogout }) {
  const role = localStorage.getItem("role");

  let menuItems = [
    { key: "dashboard", label: "Dashboard", icon: "bx bxs-dashboard" },
  ];

  if (role === "ROLE_ADMIN") {
    menuItems.push(
      { key: "user", label: "Users", icon: "bx bxs-group" },
      { key: "courses", label: "Courses", icon: "bx bxs-book" }
    );
  } else if (role === "ROLE_INSTRUCTOR") {
    menuItems.push(
      { key: "courses", label: "My Courses", icon: "bx bxs-book" },
      { key: "assessments", label: "MCQ Assessments", icon: "bx bxs-edit-alt" },
      { key: "doubts", label: "Student Doubts", icon: "bx bxs-help-circle" }
    );
  } else if (role === "ROLE_VERIFIER") {
    menuItems.push(
      { key: "verification", label: "Audit Queue", icon: "bx bxs-shield-quarter" }
    );
  }

  const workspaceTitle = 
    role === "ROLE_ADMIN" ? "Admin Workspace" :
    role === "ROLE_INSTRUCTOR" ? "Instructor Panel" :
    role === "ROLE_VERIFIER" ? "Verifier Panel" : "Management Console";

  return (
    <aside className="w-80 bg-slate-950 text-slate-400 border-r border-slate-900 flex flex-col min-h-screen">
      {/* Header Profile Panel */}
      <div
        className="flex items-center gap-3.5 p-8 border-b border-slate-900/50 cursor-pointer hover:bg-slate-900/40 transition duration-200"
        onClick={() => onSelect("dashboard")}
      >
        <div className="relative shrink-0">
          <img src={img1} alt="Logo" className="w-11 h-11 rounded-xl object-cover border border-slate-800" />
          <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950"></span>
        </div>
        <div>
          <span className="block text-slate-200 font-bold text-base leading-tight">CourseNexus</span>
          <span className="block text-slate-500 font-bold text-[10px] uppercase tracking-wider mt-0.5">{workspaceTitle}</span>
        </div>
      </div>

      {/* Nav List */}
      <nav className="flex-1 px-4 py-8">
        <span className="block text-[10px] font-bold uppercase tracking-widest text-slate-600 px-4 mb-4">
          Management
        </span>
        <ul className="space-y-1.5 list-none p-0 m-0">
          {menuItems.map((item) => {
            const isActive = current === item.key;
            return (
              <li key={item.key}>
                <button
                  onClick={() => onSelect(item.key)}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 transition duration-200 rounded-xl font-bold text-sm text-left border-none cursor-pointer ${
                    isActive
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/10"
                      : "bg-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-900/40"
                  }`}
                >
                  <i className={`${item.icon} text-lg shrink-0`} />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Footer */}
      <div className="p-6 border-t border-slate-900/50">
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl text-rose-500 hover:text-rose-400 bg-rose-500/5 hover:bg-rose-500/10 border border-rose-500/10 hover:border-rose-500/20 font-bold text-sm cursor-pointer transition duration-200"
        >
          <i className="bx bx-log-out text-base shrink-0" />
          <span>Logout Session</span>
        </button>
      </div>
    </aside>
  );
}

export default SideBar;
