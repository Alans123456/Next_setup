"use client";
import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Edit,
  Check,
  Upload,
  X,
  Briefcase,
  Award,
  GraduationCap,
} from "lucide-react";

export default function ProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [profileData, setProfileData] = useState({
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    location: "New York, NY",
    title: "Frontend Developer",
    bio: "Passionate frontend developer with 5+ years of experience in React and modern web technologies.",
    experience: [
      {
        id: 1,
        company: "TechCorp Inc.",
        position: "Senior Frontend Developer",
        duration: "2020 - Present",
        description: "Led frontend team building enterprise React applications",
      },
      {
        id: 2,
        company: "WebSolutions LLC",
        position: "Frontend Developer",
        duration: "2018 - 2020",
        description:
          "Developed responsive web applications for various clients",
      },
    ],
    education: [
      {
        id: 1,
        institution: "MIT",
        degree: "B.S. Computer Science",
        year: "2018",
      },
    ],
    skills: [
      "React",
      "TypeScript",
      "Next.js",
      "Tailwind CSS",
      "Node.js",
      "GraphQL",
    ],
    resume: "john_doe_resume.pdf",
  });

  const handleInputChange = (field, value) => {
    setProfileData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSaveProfile = () => {
    setIsEditing(false);
  };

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
        <button
          onClick={() => setIsEditing(!isEditing)}
          className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
        >
          {isEditing ? (
            <>
              <Check className="w-5 h-5" />
              Save
            </>
          ) : (
            <>
              <Edit className="w-5 h-5" />
              Edit
            </>
          )}
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex flex-col md:flex-row gap-6 mb-6">
          {/* Avatar */}
          <div className="flex flex-col items-center gap-4">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white text-3xl font-bold">
              JD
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
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => handleInputChange("name", e.target.value)}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
                  />
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {profileData.name}
                </h2>
                <p className="text-lg text-red-600 dark:text-red-400 font-medium">
                  {profileData.title}
                </p>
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
                onChange={(e) => handleInputChange("email", e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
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
              />
            ) : (
              <p className="font-medium text-gray-900 dark:text-white">
                {profileData.phone}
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
              />
            ) : (
              <p className="font-medium text-gray-900 dark:text-white">
                {profileData.location}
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
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400">
              {profileData.bio}
            </p>
          )}
        </div>
      </div>

      {/* Skills */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
          Skills
        </h3>
        <div className="flex flex-wrap gap-2">
          {profileData.skills.map((skill, idx) => (
            <span
              key={idx}
              className="px-4 py-2 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 rounded-full text-sm font-medium"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      {/* Experience */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Briefcase className="w-5 h-5" />
          Experience
        </h3>
        <div className="space-y-4">
          {profileData.experience.map((exp) => (
            <div
              key={exp.id}
              className="pb-4 border-b border-gray-200 dark:border-gray-700 last:border-0"
            >
              <h4 className="font-bold text-gray-900 dark:text-white">
                {exp.position}
              </h4>
              <p className="text-red-600 dark:text-red-400 font-medium">
                {exp.company}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                {exp.duration}
              </p>
              <p className="text-gray-600 dark:text-gray-400">
                {exp.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Education */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <GraduationCap className="w-5 h-5" />
          Education
        </h3>
        <div className="space-y-4">
          {profileData.education.map((edu) => (
            <div key={edu.id} className="pb-4 last:pb-0">
              <h4 className="font-bold text-gray-900 dark:text-white">
                {edu.degree}
              </h4>
              <p className="text-red-600 dark:text-red-400 font-medium">
                {edu.institution}
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Graduated {edu.year}
              </p>
            </div>
          ))}
        </div>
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
                {profileData.resume}
              </p>
              <p className="text-xs text-gray-600 dark:text-gray-400">
                Updated Jan 15, 2024
              </p>
            </div>
          </div>
          {isEditing && (
            <button className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
              <Upload className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Save Button */}
      {isEditing && (
        <div className="flex gap-3">
          <button
            onClick={handleSaveProfile}
            className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold transition-colors"
          >
            Save Changes
          </button>
          <button
            onClick={() => setIsEditing(false)}
            className="flex-1 py-3 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white rounded-lg font-bold hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
