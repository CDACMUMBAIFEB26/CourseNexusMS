import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebookF,
  faInstagram,
  faLinkedinIn,
} from "@fortawesome/free-brands-svg-icons";
import { Link } from "react-router-dom";

/**
 * What it does: Renders the Footer React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 py-10 px-6">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
        {/* Brand */}
        <div>
          <h3 className="text-xl font-bold text-white mb-3">CourseNexus</h3>
          <p className="text-gray-400 text-sm leading-relaxed">
            Empowering learners with quality education. A project by CourseNexus developers.
          </p>
        </div>

        {/* Master Courses */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">
            Master Courses
          </h3>
          <ul className="space-y-2">
            <li className="hover:text-white cursor-pointer">Web Development</li>
            <li className="hover:text-white cursor-pointer">Programming</li>
            <li className="hover:text-white cursor-pointer">
              Machine Learning
            </li>
            <li className="hover:text-white cursor-pointer">
              Project Fundamentals
            </li>
          </ul>
        </div>

        {/* Beginner Courses */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">
            Beginner Courses
          </h3>
          <ul className="space-y-2">
            <li className="hover:text-white cursor-pointer">Web Development</li>
            <li className="hover:text-white cursor-pointer">Programming</li>
            <li className="hover:text-white cursor-pointer">
              Machine Learning
            </li>
            <li className="hover:text-white cursor-pointer">
              Project Fundamentals
            </li>
          </ul>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2">
            <li className="hover:text-white">
              <Link to="/" className="text-gray-300 hover:text-white no-underline transition">Home</Link>
            </li>
            <li className="hover:text-white">
              <Link to="/courses" className="text-gray-300 hover:text-white no-underline transition">Courses</Link>
            </li>
            <li className="hover:text-white">
              <Link to="/about" className="text-gray-300 hover:text-white no-underline transition">About Us</Link>
            </li>
            <li className="hover:text-white">
              <Link to="/contact" className="text-gray-300 hover:text-white no-underline transition">Contact Us</Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Copyright + Socials */}
      <div className="border-t border-gray-700 pt-6 flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto">
        <p className="text-sm">
          © {new Date().getFullYear()} CourseNexus — All rights reserved.
        </p>
        <div className="flex space-x-4 mt-4 md:mt-0">
          <button
            type="button"
            aria-label="Facebook"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-indigo-600 text-white transition"
          >
            <FontAwesomeIcon icon={faFacebookF} />
          </button>
          <button
            type="button"
            aria-label="Instagram"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-pink-500 text-white transition"
          >
            <FontAwesomeIcon icon={faInstagram} />
          </button>
          <button
            type="button"
            aria-label="LinkedIn"
            className="w-9 h-9 flex items-center justify-center rounded-full bg-gray-800 hover:bg-blue-500 text-white transition"
          >
            <FontAwesomeIcon icon={faLinkedinIn} />
          </button>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
