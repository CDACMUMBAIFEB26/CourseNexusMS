import React, { useState, useEffect } from "react";
import Navbar from "../../Components/common/Navbar";
import ImgUpload from "./ImgUpload";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGithub, faLinkedin } from "@fortawesome/free-brands-svg-icons";
import {
  faUser, faEnvelope, faPhone, faVenus, faMars,
  faCalendar, faBriefcase, faMapMarkerAlt, faBookOpen, faEdit
} from "@fortawesome/free-solid-svg-icons";
import { profileService } from "../../api/profile.service";
import EditProfileModal from "./EditProfileModal";

/**
 * What it does: Renders the Profile React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function Profile() {
  const id = localStorage.getItem("id");
  const [userDetails, setUserDetails] = useState(null);
  const [profileImage, setProfileImage] = useState(localStorage.getItem("profileImage") || "");
  const [loading, setLoading] = useState(true);
  const [loadingImage, setLoadingImage] = useState(true);
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);

  useEffect(() => {
    /**
     * What it does: Handles the fetch user details workflow used by this screen or
     * service.
     * How it works: It validates the current inputs or state, calls the needed service
     * or browser API, then updates React state so the UI reflects the result.
     */
    async function fetchUserDetails() {
      try {
        const userRes = await profileService.getUserDetails(id);
        if (userRes.success) setUserDetails(userRes.data);

        const imgRes = await profileService.getProfileImage(id);
        if (imgRes.success) setProfileImage(imgRes.data);
      } finally {
        setLoading(false);
        setLoadingImage(false);
      }
    }
    fetchUserDetails();
  }, [id]);

  /**
   * What it does: Handles the update user workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const updateUser = async (updatedData) => {
    try {
      await profileService.updateUser(id, updatedData);
      setUserDetails(prev => ({ ...prev, ...updatedData }));
      return true;
    } catch (err) {
      return false;
    }
  };

  /**
   * What it does: Handles the handle image change workflow used by this screen or
   * service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const handleImageChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const res = await profileService.uploadProfileImage(id, file);
    if (res.success) setProfileImage(URL.createObjectURL(file));
  };

  /**
   * What it does: Handles the get gender icon workflow used by this screen or service.
   * How it works: It validates the current inputs or state, calls the needed service or
   * browser API, then updates React state so the UI reflects the result.
   */
  const getGenderIcon = (gender) => {
    if (gender?.toLowerCase() === "female") return faVenus;
    if (gender?.toLowerCase() === "male") return faMars;
    return faUser;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8fafc] flex flex-col justify-center items-center">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
        <span className="mt-3 text-slate-500 font-medium">Loading profile details...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-800 font-sans">
      <Navbar page="profile" />

      <main className="max-w-7xl mx-auto px-6 py-12">
        {/* Cover / Profile Banner Card */}
        <div className="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden mb-8">
          <div className="h-32 bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 relative">
            <div className="absolute inset-0 opacity-10">
              <div className="w-96 h-32 bg-indigo-500 rounded-full blur-2xl"></div>
            </div>
          </div>
          
          <div className="px-8 pb-8 relative">
            <div className="flex flex-col sm:flex-row items-center sm:items-end -mt-16 sm:gap-6 text-center sm:text-left">
              <div className="relative z-10 p-1.5 bg-white rounded-3xl shadow-md border border-slate-100">
                <ImgUpload
                  onChange={handleImageChange}
                  src={loadingImage ? null : profileImage}
                  isLoading={loadingImage}
                />
              </div>
              <div className="mt-4 sm:mt-0 flex-1 flex flex-col sm:flex-row sm:items-center sm:justify-between w-full gap-4">
                <div>
                  <h2 className="text-3xl font-extrabold text-slate-950 tracking-tight mb-1">
                    {userDetails?.username || "User"}
                  </h2>
                  <p className="text-indigo-600 font-bold text-base mb-1">{userDetails?.profession || "Learner"}</p>
                  {userDetails?.location && (
                    <div className="flex items-center justify-center sm:justify-start gap-1.5 text-slate-500 text-sm">
                      <FontAwesomeIcon icon={faMapMarkerAlt} className="text-slate-400 text-xs" />
                      <span>{userDetails.location}</span>
                    </div>
                  )}
                </div>
                
                <button
                  onClick={() => setIsEditModalVisible(true)}
                  className="px-5 py-3 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl font-bold transition duration-200 shadow-md flex items-center justify-center gap-2 text-sm shrink-0"
                >
                  <FontAwesomeIcon icon={faEdit} className="text-xs" />
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Social Accounts Badge Link Column */}
            {(userDetails?.linkedin_url || userDetails?.github_url) && (
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 mt-8 pt-6 border-t border-slate-100">
                {userDetails?.linkedin_url && (
                  <a
                    href={userDetails.linkedin_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100/80 text-blue-600 rounded-xl transition font-semibold text-xs no-underline border border-blue-100"
                  >
                    <FontAwesomeIcon icon={faLinkedin} className="text-sm" />
                    LinkedIn Profile
                  </a>
                )}
                {userDetails?.github_url && (
                  <a
                    href={userDetails.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl transition font-semibold text-xs no-underline border border-slate-200/60"
                  >
                    <FontAwesomeIcon icon={faGithub} className="text-sm" />
                    GitHub Profile
                  </a>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Detailed Grid Stats */}
        <div className="bg-white rounded-3xl border border-slate-200/60 p-8 shadow-sm">
          <h3 className="text-xl font-bold text-slate-950 mb-6 flex items-center gap-2.5">
            <FontAwesomeIcon icon={faUser} className="text-indigo-600 text-base" />
            Personal & Platform Records
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <InfoCard icon={faEnvelope} label="Email Address" value={userDetails?.email} iconColor="text-indigo-500 bg-indigo-50 border-indigo-100" />
            <InfoCard icon={faPhone} label="Phone Number" value={userDetails?.mobileNumber} iconColor="text-emerald-500 bg-emerald-50 border-emerald-100" />
            <InfoCard icon={getGenderIcon(userDetails?.gender)} label="Gender" value={userDetails?.gender} iconColor="text-purple-500 bg-purple-50 border-purple-100" />
            <InfoCard icon={faCalendar} label="Date of Birth" value={userDetails?.dob} iconColor="text-blue-500 bg-blue-50 border-blue-100" />
            <InfoCard icon={faBriefcase} label="Profession" value={userDetails?.profession} iconColor="text-orange-500 bg-orange-50 border-orange-100" />
            <InfoCard icon={faBookOpen} label="Learning Courses" value={userDetails?.learningCourses?.length || 0} iconColor="text-pink-500 bg-pink-50 border-pink-100" />
          </div>
        </div>
      </main>

      <EditProfileModal
        visible={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        userDetails={userDetails}
        onUpdate={updateUser}
      />
    </div>
  );
}

/**
 * What it does: Renders the InfoCard React UI section or page.
 * How it works: It combines local state, props, service calls, and JSX markup so the
 * surrounding route can present this part of the CourseNexus experience.
 */
function InfoCard({ icon, label, value, iconColor = "" }) {
  return (
    <div className="p-5 bg-slate-50 hover:bg-slate-50 border border-slate-100 hover:border-slate-200 rounded-2xl transition duration-200 flex items-start gap-4">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${iconColor}`}>
        <FontAwesomeIcon icon={icon} className="text-base" />
      </div>
      <div>
        <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">{label}</span>
        <span className="text-slate-900 font-semibold text-base break-all">
          {value || "Not specified"}
        </span>
      </div>
    </div>
  );
}

export default Profile;
