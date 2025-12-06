"use client";
import { useState, useEffect } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit,
  Check,
  Upload,
  Briefcase,
  Award,
  GraduationCap,
  Loader,
} from "lucide-react";
import { authService } from "@/api/authService";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileData, setProfileData] = useState({
    full_name: "",
    email: "",
    phone: "",
    location: "",
    title: "",
    bio: "",
    experience: [],
    education: [],
    skills: [],
    resume: "",
  });

  // Fetch profile data on component mount
  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setIsLoading(true);
    setError("");
    try {
      // First get user type and basic info
      const userData = await authService.getCurrentUserWithRetry();

      if (!userData) {
        throw new Error("Please login to view profile");
      }

      // Get jobseeker specific profile
      const jobseekerProfile = await authService.getJobseekerProfile();

      if (jobseekerProfile) {
        setProfileData({
          full_name: jobseekerProfile.full_name || userData.full_name || "",
          email: userData.email || "",
          phone: jobseekerProfile.phone || "",
          location: jobseekerProfile.location || "",
          title: jobseekerProfile.title || "",
          bio: jobseekerProfile.bio || "",
          experience: jobseekerProfile.experience || [],
          education: jobseekerProfile.education || [],
          skills: jobseekerProfile.skills || [],
          resume: jobseekerProfile.resume || "",
        });
      } else {
        // Fallback to user data if no specific profile
        setProfileData((prev) => ({
          ...prev,
          full_name: userData.full_name || "",
          email: userData.email || "",
        }));
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
      setError(err.message || "Failed to load profile data");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      // Prepare data for API (only fields that should be updated)
      const updateData = {
        full_name: profileData.full_name,
        phone: profileData.phone,
        location: profileData.location,
        title: profileData.title,
        bio: profileData.bio,
        experience: profileData.experience,
        education: profileData.education,
        skills: profileData.skills,
        resume: profileData.resume,
      };

      // Remove empty fields
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined || updateData[key] === "") {
          delete updateData[key];
        }
      });

      // Call update API
      const updatedProfile = await authService.updateJobseekerProfile(
        updateData
      );

      // Update local state with response
      if (updatedProfile) {
        setProfileData((prev) => ({
          ...prev,
          ...updatedProfile,
          // Keep email from user data (shouldn't change)
          email: prev.email,
        }));

        setSuccess("Profile updated successfully!");
        setIsEditing(false);

        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      console.error("Error updating profile:", err);
      setError(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  // Helper functions for managing arrays
  const addExperience = () => {
    const newExperience = {
      id: Date.now(),
      company: "",
      position: "",
      duration: "",
      description: "",
    };
    setProfileData((prev) => ({
      ...prev,
      experience: [...prev.experience, newExperience],
    }));
  };

  const updateExperience = (id, field, value) => {
    setProfileData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp
      ),
    }));
  };

  const removeExperience = (id) => {
    setProfileData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }));
  };

  const addEducation = () => {
    const newEducation = {
      id: Date.now(),
      institution: "",
      degree: "",
      year: "",
    };
    setProfileData((prev) => ({
      ...prev,
      education: [...prev.education, newEducation],
    }));
  };

  const updateEducation = (id, field, value) => {
    setProfileData((prev) => ({
      ...prev,
      education: prev.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu
      ),
    }));
  };

  const removeEducation = (id) => {
    setProfileData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  const addSkill = () => {
    const newSkill = prompt("Enter a new skill:");
    if (newSkill && newSkill.trim()) {
      setProfileData((prev) => ({
        ...prev,
        skills: [...prev.skills, newSkill.trim()],
      }));
    }
  };

  const removeSkill = (index) => {
    setProfileData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="w-8 h-8 text-red-600 animate-spin" />
        <span className="ml-3 text-gray-600 dark:text-gray-400">
          Loading profile...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your professional profile
          </p>
        </div>
        {!isEditing && (
          <button
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            <Edit className="w-5 h-5" />
            Edit Profile
          </button>
        )}
      </div>

      {/* Error/Success Messages */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
          <p className="text-red-600 dark:text-red-400 font-medium">{error}</p>
        </div>
      )}
      {success && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-green-600 dark:text-green-400 font-medium">
            {success}
          </p>
        </div>
      )}

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 mb-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-3xl font-bold">
              {profileData.full_name
                ?.split(" ")
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "JD"}
            </div>
            {isEditing && (
              <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
                <Upload className="w-4 h-4" />
                <span className="text-sm">Change Photo</span>
              </button>
            )}
          </div>

          {/* Basic Info */}
          <div className="flex-1">
            {isEditing ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={profileData.full_name}
                    onChange={(e) =>
                      handleInputChange("full_name", e.target.value)
                    }
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Professional Title
                  </label>
                  <input
                    type="text"
                    value={profileData.title}
                    onChange={(e) => handleInputChange("title", e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="e.g., Frontend Developer"
                  />
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {profileData.full_name || "Not set"}
                </h2>
                {profileData.title && (
                  <p className="text-lg text-red-600 dark:text-red-400 font-medium">
                    {profileData.title}
                  </p>
                )}
              </>
            )}
          </div>
        </div>

        {/* Contact Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6 pb-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-2">
              <Mail className="w-4 h-4" />
              <span className="text-sm">Email</span>
            </div>
            {isEditing ? (
              <input
                type="email"
                value={profileData.email}
                disabled
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white cursor-not-allowed"
              />
            ) : (
              <p className="font-medium text-gray-900 dark:text-white">
                {profileData.email}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-2">
              <Phone className="w-4 h-4" />
              <span className="text-sm">Phone</span>
            </div>
            {isEditing ? (
              <input
                type="tel"
                value={profileData.phone}
                onChange={(e) => handleInputChange("phone", e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="+1 (555) 123-4567"
              />
            ) : (
              <p className="font-medium text-gray-900 dark:text-white">
                {profileData.phone || "Not set"}
              </p>
            )}
          </div>

          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400 mb-2">
              <MapPin className="w-4 h-4" />
              <span className="text-sm">Location</span>
            </div>
            {isEditing ? (
              <input
                type="text"
                value={profileData.location}
                onChange={(e) => handleInputChange("location", e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="City, State"
              />
            ) : (
              <p className="font-medium text-gray-900 dark:text-white">
                {profileData.location || "Not set"}
              </p>
            )}
          </div>
        </div>

        {/* Bio */}
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-3">Bio</h3>
          {isEditing ? (
            <textarea
              value={profileData.bio}
              onChange={(e) => handleInputChange("bio", e.target.value)}
              rows="3"
              className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              placeholder="Tell us about yourself..."
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              {profileData.bio || "No bio added yet."}
            </p>
          )}
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Skills
          </h3>
          {isEditing && (
            <button
              onClick={addSkill}
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
            >
              + Add Skill
            </button>
          )}
        </div>
        {profileData.skills?.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {profileData.skills.map((skill, idx) => (
              <div key={idx} className="relative group">
                <span className="px-4 py-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full text-sm font-medium">
                  {skill}
                </span>
                {isEditing && (
                  <button
                    onClick={() => removeSkill(idx)}
                    className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            No skills added yet.
          </p>
        )}
      </div>

      {/* Experience */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Briefcase className="w-5 h-5" />
            Experience
          </h3>
          {isEditing && (
            <button
              onClick={addExperience}
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
            >
              + Add Experience
            </button>
          )}
        </div>
        {profileData.experience?.length > 0 ? (
          <div className="space-y-4">
            {profileData.experience.map((exp) => (
              <div
                key={exp.id}
                className="pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0"
              >
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <input
                        type="text"
                        value={exp.position}
                        onChange={(e) =>
                          updateExperience(exp.id, "position", e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-bold"
                        placeholder="Position"
                      />
                      <button
                        onClick={() => removeExperience(exp.id)}
                        className="ml-2 text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={exp.company}
                      onChange={(e) =>
                        updateExperience(exp.id, "company", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-red-600"
                      placeholder="Company"
                    />
                    <input
                      type="text"
                      value={exp.duration}
                      onChange={(e) =>
                        updateExperience(exp.id, "duration", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      placeholder="Duration (e.g., 2020 - Present)"
                    />
                    <textarea
                      value={exp.description}
                      onChange={(e) =>
                        updateExperience(exp.id, "description", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Description"
                      rows="2"
                    />
                  </div>
                ) : (
                  <>
                    <h4 className="font-bold text-gray-900 dark:text-white">
                      {exp.position || "Position not specified"}
                    </h4>
                    <p className="text-red-600 dark:text-red-400 font-medium">
                      {exp.company || "Company not specified"}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      {exp.duration || "Duration not specified"}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                      {exp.description || "No description provided"}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            No experience added yet.
          </p>
        )}
      </div>

      {/* Education */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <GraduationCap className="w-5 h-5" />
            Education
          </h3>
          {isEditing && (
            <button
              onClick={addEducation}
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
            >
              + Add Education
            </button>
          )}
        </div>
        {profileData.education?.length > 0 ? (
          <div className="space-y-4">
            {profileData.education.map((edu) => (
              <div key={edu.id} className="pb-4 last:pb-0">
                {isEditing ? (
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <input
                        type="text"
                        value={edu.degree}
                        onChange={(e) =>
                          updateEducation(edu.id, "degree", e.target.value)
                        }
                        className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-bold"
                        placeholder="Degree"
                      />
                      <button
                        onClick={() => removeEducation(edu.id)}
                        className="ml-2 text-red-600 hover:text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                    <input
                      type="text"
                      value={edu.institution}
                      onChange={(e) =>
                        updateEducation(edu.id, "institution", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-red-600"
                      placeholder="Institution"
                    />
                    <input
                      type="text"
                      value={edu.year}
                      onChange={(e) =>
                        updateEducation(edu.id, "year", e.target.value)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm"
                      placeholder="Graduation Year"
                    />
                  </div>
                ) : (
                  <>
                    <h4 className="font-bold text-gray-900 dark:text-white">
                      {edu.degree || "Degree not specified"}
                    </h4>
                    <p className="text-red-600 dark:text-red-400 font-medium">
                      {edu.institution || "Institution not specified"}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {edu.year
                        ? `Graduated ${edu.year}`
                        : "Year not specified"}
                    </p>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500 dark:text-gray-400 italic">
            No education added yet.
          </p>
        )}
      </div>

      {/* Resume */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Resume
        </h3>
        <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Award className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                {profileData.resume || "No resume uploaded"}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {profileData.resume ? "Uploaded" : "Click upload to add resume"}
              </p>
            </div>
          </div>
          {isEditing && (
            <button className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
              <Upload className="w-4 h-4" />
              <span className="text-sm">
                {profileData.resume ? "Change" : "Upload"}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Save/Cancel Buttons */}
      {isEditing && (
        <div className="flex gap-3">
          <button
            onClick={handleSaveProfile}
            disabled={isSaving}
            className="flex-1 py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg font-bold transition-colors flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Check className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
          <button
            onClick={() => {
              setIsEditing(false);
              fetchProfileData(); // Refresh data to discard changes
            }}
            disabled={isSaving}
            className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
