"use client";
import { useState, useEffect } from "react";
import {
  Users,
  Search,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Star,
  ThumbsUp,
  ThumbsDown,
  Download,
  Eye,
  ExternalLink,
  AlertCircle,
  LogIn,
} from "lucide-react";
import { applicationsService } from "@/api/applicationService";
import Link from "next/link";

export default function ApplicationsPage() {
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [authError, setAuthError] = useState(false);
  const [permissionError, setPermissionError] = useState(false);
  const [filters, setFilters] = useState({
    status: "all",
    position: "all",
    rating: "all",
    search: "",
  });

  // Transform API data to match frontend structure
  const transformApplicantData = (apiData) => {
    if (!apiData || !Array.isArray(apiData)) return [];

    return apiData.map((item) => {
      // Generate a name - use jobseeker_name if available, otherwise jobseeker_username
      const name = item.jobseeker_name?.trim()
        ? item.jobseeker_name
        : item.jobseeker_username || "Anonymous Applicant";

      // Generate email from username
      const email = item.jobseeker_username
        ? `${item.jobseeker_username}@example.com`
        : "applicant@example.com";

      return {
        id: item.id,
        name: name,
        email: email,
        phone: "Not provided",
        position: item.job_title || "Position not specified",
        status: (item.status || "pending").toLowerCase(),
        rating: 4.0, // Default rating
        appliedDate: formatAppliedDate(item.applied_at),
        experience: "Not specified",
        education: "Not specified",
        location: "Location not specified",
        skills: ["Skills not specified"],
        portfolio: "",
        linkedin: "",
        resumeUrl: "",
        cover_letter: item.cover_letter || "",
        company_name: item.company_name || "",
        jobseeker_username: item.jobseeker_username || "",
        // Original API fields for updates
        job: item.job, // Keep the job ID for updates
        jobseeker: item.jobseeker, // Keep the jobseeker ID for updates
        _original: item,
      };
    });
  };

  // Format applied date to relative time
  const formatAppliedDate = (dateString) => {
    if (!dateString) return "Recently";

    try {
      const appliedDate = new Date(dateString);
      if (isNaN(appliedDate.getTime())) return "Recently";

      const now = new Date();
      const diffInMs = now - appliedDate;
      const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));

      if (diffInDays === 0) {
        return "Today";
      } else if (diffInDays === 1) {
        return "1 day ago";
      } else if (diffInDays < 7) {
        return `${diffInDays} days ago`;
      } else if (diffInDays < 30) {
        const weeks = Math.floor(diffInDays / 7);
        return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
      } else {
        return appliedDate.toLocaleDateString();
      }
    } catch (error) {
      console.error("Error formatting date:", error);
      return "Recently";
    }
  };

  // Fetch all applications
  const fetchApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      setAuthError(false);
      setPermissionError(false);

      console.log("Fetching applications...");
      const data = await applicationsService.getApplications();
      console.log("Applications data:", data);

      // Handle the API response structure (results array)
      const applicationsData = data.results || data || [];

      // Transform the API data
      const transformedData = transformApplicantData(applicationsData);
      setApplicants(transformedData);

      if (transformedData.length > 0 && !selectedApplicant) {
        setSelectedApplicant(transformedData[0]);
      }
    } catch (error) {
      console.error("Failed to fetch applications:", error);

      // Check error type
      if (
        error.message?.includes("permission") ||
        error.message?.includes("401") ||
        error.message?.includes("403")
      ) {
        if (error.message?.includes("permission")) {
          setPermissionError(true);
          setError(
            "You don't have permission to view applications. Only company users can access this page."
          );
        } else {
          setAuthError(true);
          setError("Please log in to view applications.");
        }
      } else if (error.message?.includes("Failed to fetch")) {
        setError(
          "Cannot connect to server. Please check your internet connection."
        );
      } else {
        setError(error.message || "Failed to load applications");
      }

      // Set empty array
      setApplicants([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  // Update application status
  const handleStatusChange = async (applicantId, newStatus) => {
    try {
      console.log(`Updating status for ${applicantId} to ${newStatus}`);

      // Find the applicant to get all required fields
      const applicant = applicants.find((app) => app.id === applicantId);
      if (!applicant) {
        throw new Error("Applicant not found");
      }

      // Prepare the update data with all required fields
      const updateData = {
        job: applicant.job || applicant._original?.job,
        cover_letter:
          applicant.cover_letter || applicant._original?.cover_letter,
        status: newStatus,
      };

      console.log("Update data:", updateData);

      // First try PUT, if fails try PATCH
      try {
        await applicationsService.updateApplicationStatus(
          applicantId,
          updateData
        );
        console.log("Status updated successfully via PUT");
      } catch (putError) {
        console.log("PUT failed, trying PATCH...", putError);
        try {
          await applicationsService.patchApplicationStatus(
            applicantId,
            updateData
          );
          console.log("Status updated successfully via PATCH");
        } catch (patchError) {
          // If PATCH also fails, try sending jobseeker field too
          console.log(
            "PATCH failed, trying with jobseeker field...",
            patchError
          );
          const updateDataWithJobseeker = {
            ...updateData,
            jobseeker: applicant.jobseeker || applicant._original?.jobseeker,
          };
          await applicationsService.updateApplicationStatus(
            applicantId,
            updateDataWithJobseeker
          );
        }
      }

      // Update local state after successful update
      setApplicants((prev) =>
        prev.map((app) => {
          if (app.id === applicantId) {
            const updated = { ...app, status: newStatus };
            if (selectedApplicant?.id === applicantId) {
              setSelectedApplicant(updated);
            }
            return updated;
          }
          return app;
        })
      );

      // Show success message
      setError(null);

      // Optional: Show success notification
      setTimeout(() => {
        setError(`Status updated to ${newStatus} successfully!`);
        setTimeout(() => setError(null), 3000);
      }, 100);
    } catch (error) {
      console.error("Failed to update application status:", error);
      const errorMessage = error.response?.data
        ? JSON.stringify(error.response.data)
        : error.message;
      setError(`Failed to update status: ${errorMessage}`);

      // Revert optimistic update
      fetchApplications();
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "accepted":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      case "interview":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "reviewed":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  // Filter applicants
  const filteredApplicants = applicants.filter((applicant) => {
    if (!applicant) return false;

    if (filters.status !== "all" && applicant.status !== filters.status)
      return false;
    if (filters.position !== "all" && applicant.position !== filters.position)
      return false;
    if (filters.rating !== "all") {
      const rating = parseInt(filters.rating);
      const applicantRating = applicant.rating || 0;
      if (rating === 4 && applicantRating < 4) return false;
      if (rating === 3 && applicantRating < 3) return false;
    }
    if (
      filters.search &&
      !applicant.name?.toLowerCase().includes(filters.search.toLowerCase()) &&
      !applicant.position
        ?.toLowerCase()
        .includes(filters.search.toLowerCase()) &&
      !applicant.jobseeker_username
        ?.toLowerCase()
        .includes(filters.search.toLowerCase())
    )
      return false;
    return true;
  });

  // If there's a permission error
  if (permissionError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-20 h-20 mx-auto mb-6 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center">
            <AlertCircle className="w-10 h-10 text-red-600 dark:text-red-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Access Restricted
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            This page is only accessible to company users. Please switch to a
            company account or contact support if you believe this is an error.
          </p>
          <div className="space-y-3">
            <Link
              href="/dashboard"
              className="block w-full py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              Go to Dashboard
            </Link>
            <Link
              href="/jobs"
              className="block w-full py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-medium rounded-lg transition-colors"
            >
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // If there's an auth error
  if (authError) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 max-w-md w-full text-center shadow-lg">
          <div className="w-20 h-20 mx-auto mb-6 bg-yellow-100 dark:bg-yellow-900/20 rounded-full flex items-center justify-center">
            <LogIn className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
            Sign In Required
          </h2>
          <p className="text-gray-600 dark:text-gray-300 mb-6">
            Please sign in to view and manage job applications.
          </p>
          <div className="space-y-3">
            <Link
              href="/auth/login"
              className="block w-full py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center justify-center gap-2"
            >
              <LogIn className="w-5 h-5" />
              Sign In
            </Link>
            <Link
              href="/"
              className="block w-full py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-medium rounded-lg transition-colors"
            >
              Go to Homepage
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i}>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2"></div>
                <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded"></div>
              </div>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6"
              >
                <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2 mb-6"></div>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2"></div>
              </div>
            ))}
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-3/4 mb-4"></div>
              <div className="space-y-3">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i}>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/4 mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Error state (non-auth errors)
  if (error && !authError && !permissionError) {
    return (
      <div className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-red-200 dark:border-red-800 p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Error Loading Applications
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">{error}</p>
          <div className="flex gap-3">
            <button
              onClick={fetchApplications}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              Try Again
            </button>
            <button
              onClick={() => {
                // Use demo data based on your actual API response
                const demoData = [
                  {
                    id: 1,
                    name: "Alans",
                    email: "Alans@example.com",
                    phone: "Not provided",
                    position: "svvvfvfdvdf",
                    status: "pending",
                    rating: 4.0,
                    appliedDate: "1 week ago",
                    experience: "Not specified",
                    education: "Not specified",
                    location: "Location not specified",
                    skills: ["Skills not specified"],
                    portfolio: "",
                    linkedin: "",
                    resumeUrl: "",
                    cover_letter: "ewrwerwwer",
                    company_name: "Intelzy1",
                    jobseeker_username: "Alans",
                    job: 7,
                    jobseeker: 1,
                  },
                  {
                    id: 2,
                    name: "Alans",
                    email: "Alans@example.com",
                    phone: "Not provided",
                    position: "bddfb",
                    status: "pending",
                    rating: 4.2,
                    appliedDate: "2 days ago",
                    experience: "Not specified",
                    education: "Not specified",
                    location: "Location not specified",
                    skills: ["Skills not specified"],
                    portfolio: "",
                    linkedin: "",
                    resumeUrl: "",
                    cover_letter: "sdfdsfdsf",
                    company_name: "Intelzy1",
                    jobseeker_username: "Alans",
                    job: 6,
                    jobseeker: 1,
                  },
                ];
                setApplicants(demoData);
                setSelectedApplicant(demoData[0]);
                setError(null);
              }}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-800 dark:text-gray-200 font-medium rounded-lg transition-colors"
            >
              Use Demo Data
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Job Applications
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage and review candidate applications
          </p>
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400">
          {applicants.length} candidate{applicants.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Search
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search by name, position, or username..."
                value={filters.search}
                onChange={(e) =>
                  setFilters({ ...filters, search: e.target.value })
                }
                className="w-full pl-10 pr-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Status
            </label>
            <select
              value={filters.status}
              onChange={(e) =>
                setFilters({ ...filters, status: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="reviewed">Reviewed</option>
              <option value="interview">Interview</option>
              <option value="accepted">Accepted</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Position
            </label>
            <select
              value={filters.position}
              onChange={(e) =>
                setFilters({ ...filters, position: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Positions</option>
              {[
                ...new Set(applicants.map((a) => a.position).filter(Boolean)),
              ].map((pos) => (
                <option key={pos} value={pos}>
                  {pos}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Rating
            </label>
            <select
              value={filters.rating}
              onChange={(e) =>
                setFilters({ ...filters, rating: e.target.value })
              }
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
            >
              <option value="all">All Ratings</option>
              <option value="4">4+ Stars</option>
              <option value="3">3+ Stars</option>
            </select>
          </div>
        </div>
      </div>

      {/* Applicants Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Applicant List */}
        <div className="lg:col-span-2 space-y-4">
          {filteredApplicants.length > 0 ? (
            filteredApplicants.map((applicant) => (
              <div
                key={applicant.id}
                className={`bg-white dark:bg-gray-800 rounded-xl border ${
                  selectedApplicant?.id === applicant.id
                    ? "border-red-500 dark:border-red-500 shadow-lg"
                    : "border-gray-200 dark:border-gray-700"
                } p-6 hover:shadow-lg transition-all cursor-pointer shadow-sm`}
                onClick={() => setSelectedApplicant(applicant)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                        {applicant.name}
                      </h3>
                      <div className="flex items-center">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm ml-1 font-medium">
                          {applicant.rating?.toFixed(1) || "4.0"}/5
                        </span>
                      </div>
                    </div>
                    <p className="text-red-600 dark:text-red-400 font-medium">
                      {applicant.position}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                          applicant.status
                        )}`}
                      >
                        {applicant.status
                          ? applicant.status.charAt(0).toUpperCase() +
                            applicant.status.slice(1)
                          : "Pending"}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        Applied {applicant.appliedDate}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(applicant.id, "accepted");
                      }}
                      className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded-lg transition-colors"
                      title="Accept"
                    >
                      <ThumbsUp className="w-5 h-5" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStatusChange(applicant.id, "rejected");
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                      title="Reject"
                    >
                      <ThumbsDown className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Mail className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{applicant.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span className="truncate">{applicant.location}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Calendar className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span>{applicant.experience}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Phone className="w-4 h-4 mr-2 flex-shrink-0" />
                    <span>{applicant.phone}</span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Cover Letter:
                  </p>
                  <p className="text-gray-800 dark:text-gray-200 text-sm line-clamp-2">
                    {applicant.cover_letter || "No cover letter provided"}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {applicant.skills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <Users className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                No applicants found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                {applicants.length === 0
                  ? "No applications have been submitted yet."
                  : "No applicants match your current filters."}
              </p>
            </div>
          )}
        </div>

        {/* Applicant Details */}
        {selectedApplicant ? (
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 sticky top-24">
              <div className="flex items-start justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  {selectedApplicant.name}
                </h3>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    selectedApplicant.status
                  )}`}
                >
                  {selectedApplicant.status?.toUpperCase() || "PENDING"}
                </span>
              </div>

              <div className="space-y-4 mb-6">
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Email
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white break-all">
                    {selectedApplicant.email}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Phone
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedApplicant.phone}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Position Applied
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedApplicant.position}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Applied Date
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedApplicant.appliedDate}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Company
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedApplicant.company_name}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                    Username
                  </p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {selectedApplicant.jobseeker_username}
                  </p>
                </div>
              </div>

              <div className="mb-6">
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  Cover Letter
                </p>
                <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
                    {selectedApplicant.cover_letter ||
                      "No cover letter provided"}
                  </p>
                </div>
              </div>

              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-3 mb-6">
                {selectedApplicant.portfolio && (
                  <a
                    href={selectedApplicant.portfolio}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-red-600 dark:text-red-400 hover:text-red-700 font-medium transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View Portfolio
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
                {selectedApplicant.linkedin && (
                  <a
                    href={selectedApplicant.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-blue-600 dark:text-blue-400 hover:text-blue-700 font-medium transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    LinkedIn Profile
                  </a>
                )}
                {selectedApplicant.resumeUrl && (
                  <a
                    href={selectedApplicant.resumeUrl}
                    download
                    className="flex items-center gap-2 text-green-600 dark:text-green-400 hover:text-green-700 font-medium transition-colors"
                  >
                    <Download className="w-4 h-4" />
                    Download Resume
                  </a>
                )}
              </div>

              <div className="mt-6 space-y-3">
                <button
                  onClick={() =>
                    handleStatusChange(selectedApplicant.id, "accepted")
                  }
                  className="w-full py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <ThumbsUp className="w-5 h-5" />
                  Accept Application
                </button>
                <button
                  onClick={() =>
                    handleStatusChange(selectedApplicant.id, "interview")
                  }
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
                >
                  Schedule Interview
                </button>
                <button
                  onClick={() =>
                    handleStatusChange(selectedApplicant.id, "rejected")
                  }
                  className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center justify-center gap-2 transition-colors"
                >
                  <ThumbsDown className="w-5 h-5" />
                  Reject Application
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 text-center">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                <Users className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                Select an Applicant
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Click on an applicant from the list to view their details and
                take action.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
