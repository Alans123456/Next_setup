"use client";
import { useState, useEffect } from "react";
import {
  Building,
  Mail,
  Phone,
  Globe,
  MapPin,
  Save,
  Loader,
} from "lucide-react";
import { authService } from "@/api/authService";

export default function CompanyProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [companyData, setCompanyData] = useState({
    company_name: "",
    email: "",
    phone: "",
    website: "",
    location: "",
    industry: "",
    company_size: "",
    founded_year: "",
    description: "",
    logo: "",
    statistics: {
      active_jobs: 0,
      total_applications: 0,
      hires: 0,
    },
  });

  // Fetch company data on component mount
  useEffect(() => {
    fetchCompanyData();
  }, []);

  const fetchCompanyData = async () => {
    setIsLoading(true);
    setError("");
    try {
      // First get user type and basic info
      const userData = await authService.getCurrentUserWithRetry();

      if (!userData) {
        throw new Error("Please login to view profile");
      }

      // Get company specific profile
      const companyProfile = await authService.getCompanyProfile();

      if (companyProfile) {
        setCompanyData({
          company_name: companyProfile.company_name || "",
          email: userData.email || "",
          phone: companyProfile.phone || "",
          website: companyProfile.website || "",
          location: companyProfile.location || "",
          industry: companyProfile.industry || "",
          company_size: companyProfile.company_size || "",
          founded_year: companyProfile.founded_year || "",
          description: companyProfile.description || "",
          logo: companyProfile.logo || "",
          statistics: {
            active_jobs: companyProfile.active_jobs || 0,
            total_applications: companyProfile.total_applications || 0,
            hires: companyProfile.hires || 0,
          },
        });
      } else {
        // Fallback to user data if no specific profile
        setCompanyData((prev) => ({
          ...prev,
          email: userData.email || "",
          company_name: userData.company_name || "",
        }));
      }
    } catch (err) {
      console.error("Error fetching company profile:", err);
      setError(err.message || "Failed to load company profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      // Prepare data for API
      const updateData = {
        company_name: companyData.company_name,
        phone: companyData.phone,
        website: companyData.website,
        location: companyData.location,
        industry: companyData.industry,
        company_size: companyData.company_size,
        founded_year: companyData.founded_year,
        description: companyData.description,
      };

      // Remove empty fields
      Object.keys(updateData).forEach((key) => {
        if (updateData[key] === undefined || updateData[key] === "") {
          delete updateData[key];
        }
      });

      // Call update API
      const updatedProfile = await authService.updateCompanyProfile(updateData);

      if (updatedProfile) {
        setCompanyData((prev) => ({
          ...prev,
          ...updatedProfile,
          email: prev.email, // Keep email from user data
        }));

        setSuccess("Company profile updated successfully!");
        setIsEditing(false);

        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(""), 3000);
      }
    } catch (err) {
      console.error("Error updating company profile:", err);
      setError(err.message || "Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChange = (field, value) => {
    setCompanyData((prev) => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-64">
        <Loader className="w-8 h-8 text-red-600 animate-spin" />
        <span className="ml-3 text-gray-600 dark:text-gray-400">
          Loading company profile...
        </span>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Company Header */}
      <div className="lg:col-span-3">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 shadow-sm">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 rounded-lg bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center">
                {companyData.logo ? (
                  <img
                    src={companyData.logo}
                    alt={companyData.company_name}
                    className="w-full h-full object-cover rounded-lg"
                  />
                ) : (
                  <Building className="w-12 h-12 text-white" />
                )}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {companyData.company_name || "Company Name"}
                </h1>
                {companyData.industry && companyData.founded_year ? (
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {companyData.industry} • Founded {companyData.founded_year}
                  </p>
                ) : companyData.industry ? (
                  <p className="text-gray-600 dark:text-gray-400 mt-1">
                    {companyData.industry}
                  </p>
                ) : null}
              </div>
            </div>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg"
              >
                Edit Profile
              </button>
            ) : (
              <button
                onClick={() => {
                  setIsEditing(false);
                  fetchCompanyData(); // Reload original data
                }}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Error/Success Messages */}
      {(error || success) && (
        <div className="lg:col-span-3">
          {error && (
            <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <p className="text-red-600 dark:text-red-400 font-medium">
                {error}
              </p>
            </div>
          )}
          {success && (
            <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <p className="text-green-600 dark:text-green-400 font-medium">
                {success}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      <div className="lg:col-span-2 space-y-6">
        {/* About Section */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            About Company
          </h2>
          {isEditing ? (
            <textarea
              value={companyData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              rows="5"
              placeholder="Describe your company..."
            />
          ) : (
            <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
              {companyData.description || "No description added yet."}
            </p>
          )}
        </div>

        {/* Contact Information */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
            Contact Information
          </h2>
          <div className="space-y-4">
            {/* Company Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Company Name
              </label>
              {isEditing ? (
                <input
                  type="text"
                  value={companyData.company_name}
                  onChange={(e) => handleChange("company_name", e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  required
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">
                  {companyData.company_name || "Not set"}
                </p>
              )}
            </div>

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
                  disabled
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white cursor-not-allowed"
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">
                  {companyData.email}
                </p>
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
                  placeholder="+1 (555) 123-4567"
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">
                  {companyData.phone || "Not set"}
                </p>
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
                  placeholder="https://example.com"
                />
              ) : companyData.website ? (
                <a
                  href={companyData.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-red-600 dark:text-red-400 hover:underline"
                >
                  {companyData.website}
                </a>
              ) : (
                <p className="text-gray-600 dark:text-gray-400">Not set</p>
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
                  placeholder="City, State"
                />
              ) : (
                <p className="text-gray-600 dark:text-gray-400">
                  {companyData.location || "Not set"}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Save Button */}
        {isEditing && (
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white font-medium rounded-lg flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <Loader className="w-5 h-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-5 h-5" />
                Save Changes
              </>
            )}
          </button>
        )}
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Company Info Card */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">
            Company Info
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Industry
              </p>
              {isEditing ? (
                <input
                  type="text"
                  value={companyData.industry}
                  onChange={(e) => handleChange("industry", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                  placeholder="Technology, Healthcare, etc."
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white">
                  {companyData.industry || "Not specified"}
                </p>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Company Size
              </p>
              {isEditing ? (
                <select
                  value={companyData.company_size}
                  onChange={(e) => handleChange("company_size", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                >
                  <option value="">Select size</option>
                  <option value="1-10">1-10 employees</option>
                  <option value="11-50">11-50 employees</option>
                  <option value="51-100">51-100 employees</option>
                  <option value="101-500">101-500 employees</option>
                  <option value="501-1000">501-1000 employees</option>
                  <option value="1000+">1000+ employees</option>
                </select>
              ) : (
                <p className="font-medium text-gray-900 dark:text-white">
                  {companyData.company_size
                    ? `${companyData.company_size} employees`
                    : "Not specified"}
                </p>
              )}
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Founded Year
              </p>
              {isEditing ? (
                <input
                  type="text"
                  value={companyData.founded_year}
                  onChange={(e) => handleChange("founded_year", e.target.value)}
                  className="w-full px-2 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white mt-1"
                  placeholder="e.g., 2015"
                />
              ) : (
                <p className="font-medium text-gray-900 dark:text-white">
                  {companyData.founded_year || "Not specified"}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Statistics */}
        <div className="bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20 rounded-xl border border-red-200 dark:border-red-800 p-6">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">
            Statistics
          </h3>
          <div className="space-y-3">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Active Jobs
              </p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {companyData.statistics.active_jobs}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Total Applications
              </p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {companyData.statistics.total_applications}
              </p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Hires</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                {companyData.statistics.hires}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
