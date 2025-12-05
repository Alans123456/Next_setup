"use client";
import { useState, useEffect } from "react";
import {
  Briefcase,
  Users,
  Star,
  CheckCircle,
  TrendingUp,
  ChevronRight,
  Plus,
  ClipboardList,
  AlertCircle,
  Loader2,
  Calendar,
  MapPin,
  FileText,
  Clock,
} from "lucide-react";
import Link from "next/link";
import { jobService } from "@/api/jobService";
import { applicationsService } from "@/api/applicationService";

export default function CompanyDashboardPage() {
  const [jobHistory, setJobHistory] = useState([]);
  const [applications, setApplications] = useState([]);
  const [stats, setStats] = useState({
    totalJobs: 0,
    totalApplications: 0,
    activeJobs: 0,
    hired: 0,
  });
  const [loading, setLoading] = useState({
    jobs: true,
    applications: true,
    stats: true,
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setError(null);
      await loadCompanyJobs();
      await loadCompanyApplications();
      // After both are loaded, calculate stats
      calculateDashboardStats();
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setError("Failed to load dashboard data. Please try again.");
    }
  };

  const loadCompanyJobs = async () => {
    try {
      setLoading((prev) => ({ ...prev, jobs: true }));
      const response = await jobService.getCompanyJobs();

      // Debug: Check what the API returns
      console.log("Jobs API Response:", response);

      // Extract jobs array from response
      let jobs = [];
      if (Array.isArray(response)) {
        jobs = response;
      } else if (
        response &&
        response.results &&
        Array.isArray(response.results)
      ) {
        jobs = response.results;
      } else if (response && typeof response === "object") {
        // Try to find array in object values
        const values = Object.values(response);
        for (const value of values) {
          if (Array.isArray(value)) {
            jobs = value;
            break;
          }
        }
      }

      console.log("Extracted jobs:", jobs);

      if (!Array.isArray(jobs)) {
        console.error("Jobs is not an array:", jobs);
        setJobHistory([]);
        return;
      }

      // Sort by most recent
      const sortedJobs = jobs.sort((a, b) => {
        return new Date(b.created_at) - new Date(a.created_at);
      });

      setJobHistory(sortedJobs);
    } catch (error) {
      console.error("Error loading company jobs:", error);
      setError("Failed to load jobs data. Please try again.");
    } finally {
      setLoading((prev) => ({ ...prev, jobs: false }));
    }
  };

  const loadCompanyApplications = async () => {
    try {
      setLoading((prev) => ({ ...prev, applications: true }));
      const response = await applicationsService.getApplications();

      console.log("Applications API Response:", response);

      // Extract applications array from response
      let applicationsList = [];
      if (Array.isArray(response)) {
        applicationsList = response;
      } else if (
        response &&
        response.results &&
        Array.isArray(response.results)
      ) {
        applicationsList = response.results;
      } else if (response && typeof response === "object") {
        const values = Object.values(response);
        for (const value of values) {
          if (Array.isArray(value)) {
            applicationsList = value;
            break;
          }
        }
      }

      console.log("Extracted applications:", applicationsList);

      if (!Array.isArray(applicationsList)) {
        applicationsList = [];
      }

      // Sort by most recent
      const sortedApplications = applicationsList.sort((a, b) => {
        const dateA = new Date(a.created_at || a.applied_at || Date.now());
        const dateB = new Date(b.created_at || b.applied_at || Date.now());
        return dateB - dateA;
      });

      setApplications(sortedApplications);
    } catch (error) {
      console.error("Error loading applications:", error);
      // Don't block the entire dashboard if applications fail
      setApplications([]);
    } finally {
      setLoading((prev) => ({ ...prev, applications: false }));
    }
  };

  const calculateDashboardStats = () => {
    try {
      setLoading((prev) => ({ ...prev, stats: true }));

      // Calculate stats from current state
      const totalJobs = jobHistory.length;
      const activeJobs = jobHistory.filter(
        (job) =>
          job.status === "active" || !job.status || job.status === undefined
      ).length;
      const totalApplications = applications.length;

      // Count hired applicants
      const hiredCount = applications.filter(
        (app) => app.status === "hired" || app.status === "accepted"
      ).length;

      console.log("Calculated Stats:", {
        totalJobs,
        activeJobs,
        totalApplications,
        hiredCount,
      });

      // Update stats state
      const newStats = {
        totalJobs,
        totalApplications,
        activeJobs,
        hired: hiredCount,
      };

      setStats(newStats);

      // Update display stats
      setDisplayStats([
        {
          label: "Total Jobs",
          value: totalJobs.toString(),
          icon: <Briefcase className="w-5 h-5" />,
          change: "+0",
          description: "All jobs posted",
          link: "/company/jobs",
          color: "red",
        },
        {
          label: "Total Applications",
          value: totalApplications.toString(),
          icon: <Users className="w-5 h-5" />,
          change: "+0",
          description: "All applications received",
          link: "/company/applications",
          color: "blue",
        },
        {
          label: "Active Jobs",
          value: activeJobs.toString(),
          icon: <ClipboardList className="w-5 h-5" />,
          change: "+0",
          description: "Currently active job postings",
          link: "/company/jobs?status=active",
          color: "green",
        },
        {
          label: "Hired Candidates",
          value: hiredCount.toString(),
          icon: <CheckCircle className="w-5 h-5" />,
          change: "+0",
          description: "Successful hires",
          link: "/company/applications?status=hired",
          color: "purple",
        },
      ]);
    } catch (error) {
      console.error("Error calculating dashboard stats:", error);
    } finally {
      setLoading((prev) => ({ ...prev, stats: false }));
    }
  };

  // Calculate stats whenever jobHistory or applications change
  useEffect(() => {
    if (!loading.jobs && !loading.applications) {
      calculateDashboardStats();
    }
  }, [jobHistory, applications]);

  const [displayStats, setDisplayStats] = useState([
    {
      label: "Total Jobs",
      value: "0",
      icon: <Briefcase className="w-5 h-5" />,
      change: "+0",
      description: "All jobs posted",
      link: "/company/jobs",
      color: "red",
    },
    {
      label: "Total Applications",
      value: "0",
      icon: <Users className="w-5 h-5" />,
      change: "+0",
      description: "All applications received",
      link: "/company/applications",
      color: "blue",
    },
    {
      label: "Active Jobs",
      value: "0",
      icon: <ClipboardList className="w-5 h-5" />,
      change: "+0",
      description: "Currently active job postings",
      link: "/company/jobs?status=active",
      color: "green",
    },
    {
      label: "Hired Candidates",
      value: "0",
      icon: <CheckCircle className="w-5 h-5" />,
      change: "+0",
      description: "Successful hires",
      link: "/company/applications?status=hired",
      color: "purple",
    },
  ]);

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400";
      case "reviewed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400";
      case "interview":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400";
      case "accepted":
      case "hired":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  const getStatusIcon = (status) => {
    switch (status?.toLowerCase()) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "reviewed":
        return <FileText className="w-4 h-4" />;
      case "interview":
        return <Calendar className="w-4 h-4" />;
      case "accepted":
      case "hired":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString();
  };

  if (error) {
    return (
      <div className="space-y-6">
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 mr-3" />
            <div>
              <h3 className="font-bold text-red-800 dark:text-red-300">
                Error
              </h3>
              <p className="text-red-600 dark:text-red-400 text-sm mt-1">
                {error}
              </p>
            </div>
          </div>
          <button
            onClick={loadDashboardData}
            className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {displayStats.map((stat, index) => (
          <Link
            key={index}
            href={stat.link}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow hover:border-red-200 dark:hover:border-red-800 cursor-pointer group"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {stat.label}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-2">
                  {loading.stats ? (
                    <div className="h-8 w-16 bg-gray-200 dark:bg-gray-700 animate-pulse rounded"></div>
                  ) : (
                    stat.value
                  )}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                  {stat.description}
                </p>
              </div>
              <div
                className={`p-3 rounded-lg ${
                  stat.color === "red"
                    ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                    : stat.color === "blue"
                    ? "bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400"
                    : stat.color === "green"
                    ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400"
                    : "bg-purple-50 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400"
                } group-hover:scale-110 transition-transform`}
              >
                {stat.icon}
              </div>
            </div>
            <div className="mt-4 flex items-center">
              <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              <span className="text-sm text-green-600 dark:text-green-400">
                {stat.change}
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400 ml-2">
                from last month
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Activity Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Recent Applications
            </h2>
            <Link
              href="/company/applications"
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 flex items-center"
            >
              View All <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="space-y-4">
            {loading.applications ? (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
                <p className="text-gray-500 mt-2">Loading applications...</p>
              </div>
            ) : applications.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No applications yet</p>
                <p className="text-sm mt-1">Applications will appear here</p>
              </div>
            ) : (
              applications.slice(0, 5).map((application) => (
                <Link
                  key={application.id}
                  href={`/company/applications/${application.id}`}
                  className="block p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="flex items-center">
                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center mr-3">
                          <Users className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                          <h3 className="font-medium text-gray-900 dark:text-white">
                            {application.applicant_name ||
                              application.applicant?.name ||
                              "Applicant"}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {application.job_title || "Applied for a job"}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {formatDate(
                          application.applied_at || application.created_at
                        )}
                      </span>
                      <div
                        className={`px-2 py-1 mt-2 text-xs rounded-full ${getStatusColor(
                          application.status
                        )} flex items-center gap-1`}
                      >
                        {getStatusIcon(application.status)}
                        <span>{application.status || "Pending"}</span>
                      </div>
                    </div>
                  </div>
                  {application.message && (
                    <p className="text-sm text-gray-600 dark:text-gray-400 mt-3 line-clamp-2">
                      "{application.message.substring(0, 100)}..."
                    </p>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Recent Jobs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              Recent Job Postings
            </h2>
            <Link
              href="/company/jobs"
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700"
            >
              View All
            </Link>
          </div>
          <div className="space-y-4">
            {loading.jobs ? (
              <div className="text-center py-8">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-gray-400" />
                <p className="text-gray-500 mt-2">Loading jobs...</p>
              </div>
            ) : jobHistory.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                <p>No job postings yet</p>
                <Link
                  href="/company/jobs?action=new"
                  className="text-red-600 dark:text-red-400 hover:underline mt-2 inline-block"
                >
                  Post your first job
                </Link>
              </div>
            ) : (
              jobHistory.slice(0, 5).map((job) => (
                <Link
                  key={job.id}
                  href={`/company/jobs/${job.id}`}
                  className="block p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-medium text-gray-900 dark:text-white">
                        {job.title || "Untitled Job"}
                      </h3>
                      <div className="flex flex-wrap items-center mt-2 gap-3">
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <MapPin className="w-4 h-4 mr-1" />
                          <span>{job.location || "Remote"}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Briefcase className="w-4 h-4 mr-1" />
                          <span>{job.job_type || "Full-time"}</span>
                        </div>
                        <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                          <Users className="w-4 h-4 mr-1" />
                          <span>{job.applicants_count || 0} applicants</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        <Calendar className="w-4 h-4 inline mr-1" />
                        {job.created_at
                          ? formatDate(job.created_at)
                          : "Recently"}
                      </span>
                      <div
                        className={`px-2 py-1 mt-2 text-xs rounded-full ${
                          job.urgent
                            ? "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400"
                            : job.status === "active"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400"
                        }`}
                      >
                        {job.urgent
                          ? "Urgent"
                          : job.status === "active"
                          ? "Active"
                          : "Paused"}
                      </div>
                    </div>
                  </div>
                  {job.salary && job.salary !== "Not specified" && (
                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mt-3">
                      {job.salary}
                    </p>
                  )}
                </Link>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Link
          href="/company/jobs?action=new"
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-left hover:border-red-300 dark:hover:border-red-700 transition-colors group"
        >
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 inline-block mb-4 group-hover:bg-red-100">
            <Plus className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">
            Post New Job
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Create a new job listing to attract talent
          </p>
        </Link>

        <Link
          href="/company/applications"
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-left hover:border-red-300 dark:hover:border-red-700 transition-colors group"
        >
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 inline-block mb-4 group-hover:bg-red-100">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">
            Review Applicants
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Evaluate candidates and schedule interviews
          </p>
        </Link>

        <Link
          href="/company/jobs"
          className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-6 text-left hover:border-red-300 dark:hover:border-red-700 transition-colors group"
        >
          <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 inline-block mb-4 group-hover:bg-red-100">
            <ClipboardList className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-gray-900 dark:text-white mb-2">
            View Job History
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Track all your job postings and applications
          </p>
        </Link>
      </div>

      {/* Dashboard Summary */}
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Dashboard Summary
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Briefcase className="w-5 h-5 mr-2 text-gray-500" />
              Job Overview
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <span className="text-gray-700 dark:text-gray-300">
                  Total Jobs Posted
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {loading.stats ? "..." : stats.totalJobs}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <span className="text-gray-700 dark:text-gray-300">
                  Active Job Postings
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {loading.stats ? "..." : stats.activeJobs}
                </span>
              </div>
            </div>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 dark:text-gray-300 mb-3 flex items-center">
              <Users className="w-5 h-5 mr-2 text-blue-500" />
              Applications Overview
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <span className="text-gray-700 dark:text-gray-300">
                  Total Applications
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {loading.stats ? "..." : stats.totalApplications}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/50">
                <span className="text-gray-700 dark:text-gray-300">
                  Successful Hires
                </span>
                <span className="font-bold text-green-600 dark:text-green-400">
                  {loading.stats ? "..." : stats.hired}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div className="mt-6 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Dashboard last updated:{" "}
            {new Date().toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>
      </div>
    </div>
  );
}
