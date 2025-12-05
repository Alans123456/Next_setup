"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  MapPin,
  DollarSign,
  Clock,
  Star,
  Trash2,
  Building,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { jobService } from "@/api/jobService";
import { toast } from "react-toastify";
import Cookies from "js-cookie";

export default function SavedJobsPage() {
  const router = useRouter();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is authenticated
  const isAuthenticated = () => !!Cookies.get("accessToken");

  // Fetch saved jobs
  const fetchSavedJobs = async () => {
    if (!isAuthenticated()) {
      setError("Please login to view saved jobs");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Fetch all jobs and filter for saved ones
      const allJobs = await jobService.getAllJobs();

      // Filter jobs where saved is true
      const saved = allJobs.filter((job) => job.saved === true);

      // Transform the data for display
      const transformedJobs = saved.map((job) => ({
        id: job.id,
        title: job.title,
        company:
          job.company?.company_name || job.company_name || "Unknown Company",
        location: job.location || "Not specified",
        salary: job.salary
          ? typeof job.salary === "string"
            ? job.salary
            : job.salary_min && job.salary_max
            ? `$${job.salary_min.toLocaleString()} - $${job.salary_max.toLocaleString()}`
            : "Not specified"
          : "Not specified",
        type: job.job_type || job.type || "Full-time",
        posted: job.posted_date || job.created_at || "Recently",
        description: job.description || "",
        companyInfo: {
          rating: job.company?.rating || job.company_rating || 4.0,
          reviews: job.company?.reviews_count || 0,
        },
        applicants: job.applicants_count || job.total_applicants || 0,
        savedDate:
          job.saved_date ||
          job.updated_at ||
          new Date().toISOString().split("T")[0],
        saved: true,
        remote: job.is_remote || job.remote_work || false,
        urgent: job.is_urgent || job.featured || false,
      }));

      setSavedJobs(transformedJobs);
    } catch (err) {
      console.error("Error fetching saved jobs:", err);
      setError(err.message || "Failed to load saved jobs");
      toast.error("Failed to load saved jobs", { position: "top-center" });
    } finally {
      setLoading(false);
    }
  };

  // Handle remove saved job
  const handleRemoveSavedJob = async (jobId) => {
    try {
      // Update job to set saved: false
      await jobService.patchJob(jobId, { saved: false });

      // Update local state
      setSavedJobs(savedJobs.filter((job) => job.id !== jobId));

      toast.success("Job removed from saved", { position: "top-center" });
    } catch (err) {
      console.error("Error removing saved job:", err);
      toast.error("Failed to remove job from saved", {
        position: "top-center",
      });
    }
  };

  // Handle apply button click
  const handleApplyClick = (jobId) => {
    router.push(`/jobseeker/${jobId}`);
  };

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return "Recently";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch (e) {
      return dateString;
    }
  };

  useEffect(() => {
    fetchSavedJobs();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Saved Jobs
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Jobs you've bookmarked for later
          </p>
        </div>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-red-600 animate-spin mx-auto mb-4" />
            <p className="text-gray-600 dark:text-gray-400">
              Loading saved jobs...
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb2">
            Saved Jobs
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Jobs you've bookmarked for later
          </p>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <AlertCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            {error.includes("login")
              ? "Authentication Required"
              : "Error Loading Jobs"}
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
          {error.includes("login") && (
            <button
              onClick={() => router.push("/login")}
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
            >
              Login to View Saved Jobs
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Saved Jobs
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {savedJobs.length} job{savedJobs.length !== 1 ? "s" : ""} you've
          bookmarked for later
        </p>
      </div>

      {/* Saved Jobs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {savedJobs.map((job) => (
          <div
            key={job.id}
            className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow flex flex-col"
          >
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-start gap-3 flex-1">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-100 to-orange-100 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center flex-shrink-0">
                  <Building className="w-6 h-6 text-red-600 dark:text-red-400" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                      {job.title}
                    </h3>
                    {job.urgent && (
                      <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold rounded">
                        URGENT
                      </span>
                    )}
                  </div>
                  <p className="text-red-600 dark:text-red-400 font-medium">
                    {job.company}
                  </p>
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {job.companyInfo.rating.toFixed(1)} (
                      {job.companyInfo.reviews} reviews)
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => handleRemoveSavedJob(job.id)}
                className="p-2 rounded-full text-gray-400 hover:text-red-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
                title="Remove from saved"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 mb-4 flex-1">
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <MapPin className="w-4 h-4 mr-2" />
                {job.location}
                {job.remote && (
                  <span className="ml-2 px-2 py-0.5 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-medium rounded">
                    Remote
                  </span>
                )}
              </div>
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <DollarSign className="w-4 h-4 mr-2" />
                {job.salary}
              </div>
              <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                <Clock className="w-4 h-4 mr-2" />
                {job.type}
              </div>
            </div>

            <p className="text-gray-600 dark:text-gray-400 text-sm mb-4 line-clamp-2">
              {job.description}
            </p>

            <div className="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-4">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  <Bookmark className="w-3 h-3 inline mr-1" />
                  Saved {formatDate(job.savedDate)}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {job.applicants} applicant{job.applicants !== 1 ? "s" : ""}
                </span>
              </div>
              <button
                onClick={() => handleApplyClick(job.id)}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {savedJobs.length === 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <Bookmark className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
            No Saved Jobs
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Start saving jobs to view them here later
          </p>
          <button
            onClick={() => router.push("/find-jobs")}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Browse Jobs
          </button>
        </div>
      )}
    </div>
  );
}
