"use client";
import { useState, useEffect } from "react";
import {
  Briefcase,
  Calendar,
  MapPin,
  DollarSign,
  ChevronRight,
  Users,
  AlertCircle,
  LogIn,
} from "lucide-react";
import { applicationsService } from "@/api/applicationService";
import Link from "next/link";

export default function ApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [authError, setAuthError] = useState(false);

  // Transform API data to match frontend structure
  const transformApplicationData = (apiData) => {
    if (!apiData || !Array.isArray(apiData)) return [];

    return apiData.map((item) => {
      // Determine status and color
      const status = (item.status || "pending").toLowerCase();
      let statusColor = "";
      let displayStatus = "";

      switch (status) {
        case "accepted":
          statusColor =
            "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
          displayStatus = "Accepted";
          break;
        case "rejected":
          statusColor =
            "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400";
          displayStatus = "Rejected";
          break;
        case "interview":
          statusColor =
            "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
          displayStatus = "Interview";
          break;
        case "reviewed":
          statusColor =
            "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
          displayStatus = "Under Review";
          break;
        case "pending":
        default:
          statusColor =
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
          displayStatus = "Applied";
          break;
      }

      // Format applied date
      const formatAppliedDate = (dateString) => {
        if (!dateString) return "Recently";

        try {
          const appliedDate = new Date(dateString);
          if (isNaN(appliedDate.getTime())) return "Recently";

          return appliedDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          });
        } catch (error) {
          console.error("Error formatting date:", error);
          return "Recently";
        }
      };

      // Generate salary range based on job title (you can replace this with actual salary data if available)
      const getSalaryRange = (jobTitle) => {
        if (!jobTitle) return "Salary not specified";

        const title = jobTitle.toLowerCase();
        if (title.includes("senior")) {
          return "$120,000 - $150,000";
        } else if (title.includes("junior") || title.includes("entry")) {
          return "$60,000 - $80,000";
        } else {
          return "$80,000 - $120,000";
        }
      };

      return {
        id: item.id,
        jobId: item.job,
        jobTitle: item.job_title || "Position not specified",
        company: item.company_name || "Company not specified",
        location: "Location not specified", // You might want to add location to your API
        salary: getSalaryRange(item.job_title),
        appliedDate: formatAppliedDate(item.applied_at),
        status: displayStatus,
        statusColor: statusColor,
        interviewDate: status === "interview" ? "Scheduled soon" : null,
        stage: displayStatus,
        // Additional fields from API
        cover_letter: item.cover_letter || "",
        jobseeker_username: item.jobseeker_username || "",
        // Original API data
        _original: item,
      };
    });
  };

  // Fetch my applications
  const fetchMyApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      setAuthError(false);

      console.log("Fetching my applications...");
      const data = await applicationsService.getMyApplications();
      console.log("Applications data:", data);

      // Handle the API response structure (results array)
      const applicationsData = data.results || data || [];

      // Transform the API data
      const transformedData = transformApplicationData(applicationsData);
      setApplications(transformedData);
    } catch (error) {
      console.error("Failed to fetch applications:", error);

      // Check error type
      if (
        error.message?.includes("permission") ||
        error.message?.includes("401") ||
        error.message?.includes("403")
      ) {
        setAuthError(true);
        setError("Please log in to view your applications.");
      } else if (error.message?.includes("Failed to fetch")) {
        setError(
          "Cannot connect to server. Please check your internet connection."
        );
      } else {
        setError(error.message || "Failed to load applications");
      }

      // Set empty array
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyApplications();
  }, []);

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
            Please sign in to view your job applications.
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Applications
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track the status of your job applications
          </p>
        </div>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 animate-pulse"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gray-200 dark:bg-gray-700"></div>
                  <div className="flex-1 space-y-2">
                    <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/4"></div>
                    <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                  </div>
                </div>
                <div className="flex flex-col items-start lg:items-end gap-2">
                  <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-full w-24"></div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Error state (non-auth errors)
  if (error && !authError) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            My Applications
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Track the status of your job applications
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-red-200 dark:border-red-800 p-6">
          <div className="flex items-center gap-3 mb-4">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Error Loading Applications
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-300 mb-4">{error}</p>
          <div className="flex gap-3">
            <button
              onClick={fetchMyApplications}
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
                    jobId: 7,
                    jobTitle: "svvvfvfdvdf",
                    company: "Intelzy1",
                    location: "Location not specified",
                    salary: "$80,000 - $120,000",
                    appliedDate: "Dec 5, 2025",
                    status: "Applied",
                    statusColor:
                      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
                    interviewDate: null,
                    stage: "Applied",
                    cover_letter: "ewrwerwwer",
                    jobseeker_username: "Alans",
                  },
                  {
                    id: 2,
                    jobId: 6,
                    jobTitle: "bddfb",
                    company: "Intelzy1",
                    location: "Location not specified",
                    salary: "$80,000 - $120,000",
                    appliedDate: "Dec 5, 2025",
                    status: "Applied",
                    statusColor:
                      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
                    interviewDate: null,
                    stage: "Applied",
                    cover_letter: "sdfdsfdsf",
                    jobseeker_username: "Alans",
                  },
                ];
                setApplications(demoData);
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
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          My Applications
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Track the status of your job applications
        </p>
      </div>

      {/* Application Cards */}
      <div className="space-y-4">
        {applications.length > 0 ? (
          applications.map((app) => (
            <div
              key={app.id}
              className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-red-100 to-orange-100 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center flex-shrink-0">
                    <Briefcase className="w-7 h-7 text-red-600 dark:text-red-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                      {app.jobTitle}
                    </h3>
                    <p className="text-red-600 dark:text-red-400 font-medium mb-3">
                      {app.company}
                    </p>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-4 h-4" />
                        {app.location}
                      </div>
                      <div className="flex items-center gap-1">
                        <DollarSign className="w-4 h-4" />
                        {app.salary}
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        Applied {app.appliedDate}
                      </div>
                    </div>

                    {/* Cover letter preview (optional) */}
                    {app.cover_letter && (
                      <div className="mt-3">
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                          Cover Letter:
                        </p>
                        <p className="text-gray-700 dark:text-gray-300 text-sm line-clamp-2">
                          {app.cover_letter}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-start lg:items-end gap-2">
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium ${app.statusColor}`}
                  >
                    {app.status}
                  </span>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    {app.stage}
                  </p>
                  {app.interviewDate && (
                    <p className="text-xs font-medium text-green-600 dark:text-green-400">
                      Interview: {app.interviewDate}
                    </p>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
            <Briefcase className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
              No Applications Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Start applying to jobs to track your applications here
            </p>
            <Link
              href="/jobs"
              className="inline-flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              <Briefcase className="w-4 h-4" />
              Browse Jobs
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </div>

      {/* Summary Stats */}
      {applications.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 text-center">
            <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1">
              {applications.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Total Applications
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 text-center">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400 mb-1">
              {
                applications.filter(
                  (app) =>
                    app.status === "Under Review" || app.status === "Interview"
                ).length
              }
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              In Progress
            </div>
          </div>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 text-center">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400 mb-1">
              {applications.filter((app) => app.status === "Accepted").length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Accepted
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
