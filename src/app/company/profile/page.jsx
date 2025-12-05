"use client";
import { useState } from "react";
import { Building, Mail, Phone, Globe, MapPin, Save } from "lucide-react";

export default function CompanyProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [companyData, setCompanyData] = useState({
    name: "TechCorp Inc.",
    email: "contact@techcorp.com",
    phone: "+1 (555) 123-4567",
    website: "https://techcorp.com",
    location: "San Francisco, CA",
    industry: "Technology",
    size: "100-500",
    founded: "2015",
    about: "TechCorp is a leading technology company focused on innovation and excellence. We are committed to building world-class products and services.",
    logo: "/CG.svg",
  });

  const handleSave = () => {
    setIsEditing(false);
    alert("Company profile updated successfully!");
  };

  const handleChange = (field, value) => {
    setCompanyData({ ...companyData, [field]: value });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Company Header */}
      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                <Building className="w-12 h-12 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {companyData.name}
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                  {companyData.industry} • Founded {companyData.founded}
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg"
            >
              {isEditing ? "Cancel" : "Edit Profile"}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* About Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            About Company
          </h2>
          {isEditing ? (
            <textarea
              value={companyData.about}
              onChange={(e) => handleChange("about", e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows="5"
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              {companyData.about}
            </p>
          )}
        </div>

        {/* Contact Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Contact Information
          </h2>
          <div className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Mail className="w-4 h-4 inline mr-2" />
                Email
              </label>
              {isEditing ? (
                <input
                  type="email"
                  value={companyData.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">{companyData.email}</p>
              )}
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Phone
              </label>
              {isEditing ? (
                <input
                  type="tel"
                  value={companyData.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">{companyData.phone}</p>
              )}
            </div>

            {/* Website */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Globe className="w-4 h-4 inline mr-2" />
                Website
              </label>
              {isEditing ? (
                <input
                  type="url"
                  value={companyData.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              ) : (
                <a
                  href={companyData.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-600 dark:text-red-400 hover:underline"
                >
                  {companyData.website}
                </a>
              )}
            </div>

            {/* Location */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Location
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={companyData.location}
                  onChange={(e) => handleChange("location", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">{companyData.location}</p>
              )}
            </div>
          </div>
        </div>

        {/* Save Button */}
        {isEditing && (
          <button
            onClick={handleSave}
            className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" />
            Save Changes
          </button>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Company Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Company Info</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Industry</p>
              {isEditing ? (
                <input
                  type="text"
                  value={companyData.industry}
                  onChange={(e) => handleChange("industry", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white">
                  {companyData.industry}
                </p>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Company Size</p>
              {isEditing ? (
                <select
                  value={companyData.size}
                  onChange={(e) => handleChange("size", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                >
                  <option value="1-10">1-10</option>
                  <option value="11-50">11-50</option>
                  <option value="51-100">51-100</option>
                  <option value="100-500">100-500</option>
                  <option value="500-1000">500-1000</option>
                  <option value="1000+">1000+</option>
                </select>
              ) : (
                <p className="font-medium text-gray-900 dark:text-white">
                  {companyData.size} employees
                </p>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Founded</p>
              {isEditing ? (
                <input
                  type="text"
                  value={companyData.founded}
                  onChange={(e) => handleChange("founded", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white">
                  {companyData.founded}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl border border-red-200 dark:border-red-800 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Statistics</h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Active Jobs</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">12</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Applications</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">245</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Hires</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">18</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
