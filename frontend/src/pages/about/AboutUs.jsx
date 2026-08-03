import React from "react";
import Navbar from "../../Components/common/Navbar";
import Footer from "../../Components/common/Footer";

const members = [
  { name: "Sreekar", role: "Owner", emoji: "👑", color: "from-amber-400 to-yellow-500" },
  { name: "Pragya", role: "CEO", emoji: "👩‍💼", color: "from-pink-400 to-rose-500" },
  { name: "Sunil", role: "CTO", emoji: "👨‍💻", color: "from-blue-400 to-cyan-500" },
  { name: "Aruna", role: "CFO", emoji: "👩‍🔬", color: "from-purple-400 to-indigo-500" },
  { name: "Vaishali", role: "CMO", emoji: "🎨", color: "from-orange-400 to-yellow-500" },
  { name: "Amit", role: "COO", emoji: "👨‍💼", color: "from-green-400 to-teal-500" },
];

/**
 * What it does: Renders the AboutUs React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function AboutUs() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Navbar page="about" />

      {/* Hero Header Banner */}
      <section className="bg-slate-900 text-white py-20 px-6 relative overflow-hidden text-center">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[300px] bg-indigo-500 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative z-10 max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight mb-4 text-white">
            About <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent">CourseNexus</span>
          </h1>
          <p className="text-slate-400 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed">
            Discover our cohort curriculum and get to know the team designing the next generation of online learning.
          </p>
        </div>
      </section>

      {/* Core Project Details */}
      <section className="py-20 px-6 max-w-5xl mx-auto">
        <div className="bg-white rounded-3xl border border-slate-200/60 p-8 md:p-12 shadow-sm">
          <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-4">Our Platform Vision</h2>
          <p className="text-slate-600 text-lg leading-relaxed mb-6">
            <strong>CourseNexus</strong> is a custom, full-featured Course Management System designed to empower students to enroll in expert cohort programs, track their technical learning milestones, and earn verifiable cryptographic course badges — all in a single workspace.
          </p>
          <p className="text-slate-500 text-base leading-relaxed">
            Developed with modern architecture components using React, TailwindCSS, and an ASP.NET Core 8 Web API backend using a secure MySQL database.
          </p>

          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { label: "Available Modules", value: "50+" },
              { label: "Registered Learners", value: "500+" },
              { label: "Verifiable Certificates", value: "200+" },
            ].map((stat, i) => (
              <div key={i} className="bg-slate-50 rounded-2xl p-6 text-center border border-slate-100/80">
                <p className="text-4xl font-black text-indigo-600">{stat.value}</p>
                <p className="text-slate-500 mt-1.5 font-bold text-sm tracking-wide uppercase">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-6 bg-slate-50 border-y border-slate-100">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-xs font-bold tracking-widest text-indigo-600 uppercase mb-3">Workspace Architects</h2>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
              Meet Our Executive Team 👥
            </h1>
            <p className="text-slate-500 mt-4 text-base">
              The brilliant minds behind CourseNexus
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {members.map((member, index) => (
              <div
                key={index}
                className="bg-white rounded-3xl border border-slate-200/60 p-6 text-center shadow-[0_4px_25px_rgba(0,0,0,0.01)] hover:shadow-[0_15px_40px_rgba(0,0,0,0.05)] hover:-translate-y-1.5 transition-all duration-300 group"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${member.color} text-white flex items-center justify-center text-3xl mx-auto mb-4 shadow-lg group-hover:scale-105 transition-transform duration-300`}>
                  {member.emoji}
                </div>
                <h3 className="text-base font-extrabold text-slate-950 mb-1 leading-tight">{member.name}</h3>
                <span className="text-indigo-600 text-xs font-bold uppercase tracking-wider">{member.role}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission Banner */}
      <section className="py-20 px-6 bg-slate-900 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10">
          <div className="w-[800px] h-[300px] bg-purple-500 rounded-full blur-[100px] mx-auto"></div>
        </div>
        <div className="relative z-10 max-w-3xl mx-auto">
          <h2 className="text-3xl font-extrabold mb-4">Our Core Mission 🚀</h2>
          <p className="text-slate-400 text-base leading-relaxed">
            To make quality education accessible to everyone by providing a seamless,
            interactive, and engaging learning experience. We believe in the power of
            technology to transform education for the better.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}

export default AboutUs;
