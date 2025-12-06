"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Cookies from "js-cookie";
import {
  MapPin,
  DollarSign,
  Briefcase,
  GraduationCap,
  Users,
  Star,
  Bookmark,
  Building,
  ArrowLeft,
  CheckCircle,
  ExternalLink,
  FileText,
  Share2,
  ChevronRight,
  Loader2,
  AlertCircle,
  Eye,
  Calendar,
} from "lucide-react";
import { jobService } from "@/api/jobService";
import { toast } from "react-toastify";
import JobApplicationModal from "@/Components/JobApplicationModal";

export default function JobDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isApplying, setIsApplying] = useState(false);
  const [userInfo, setUserInfo] = useState(null);

  // Check if user is authenticated
  const isAuthenticated = () => !!Cookies.get("accessToken");

  // Get user info from token
  const getUserInfo = () => {
    try {
      const accessToken = Cookies.get("accessToken");
      if (!accessToken) return null;
      const payload = JSON.parse(atob(accessToken.split(".")[1]));
      return {
        id: payload.user_id || payload.sub,
        email: payload.email,
        user_type: payload.user_type || "jobseeker",
        jobseeker_id: payload.jobseeker_id,
        company_id: payload.company_id,
        name: payload.name || payload.username,
      };
    } catch (error) {
      console.error("Error decoding token:", error);
      return null;
    }
  };

  // Fetch job details
  const fetchJobDetails = async () => {
    try {
      setLoading(true);
      setError(null);

      const jobId = params.id;
      if (!jobId) throw new Error("Job ID not found");

      const data = await jobService.getJobById(jobId);

      const transformedJob = {
        id: data.id,
        title: data.title,
        company:
          data.company?.company_name || data.company_name || "Unknown Company",
        company_id: data.company?.id || data.company_id,
        location: data.location || "Not specified",
        salary: data.salary
          ? typeof data.salary === "string"
            ? data.salary
            : data.salary_min && data.salary_max
            ? `$${data.salary_min.toLocaleString()} - $${data.salary_max.toLocaleString()}`
            : "Not specified"
          : "Not specified",
        type: data.job_type || data.type || "Full-time",
        posted: data.posted_date || data.created_at || data.posted,
        description: data.description || "",
        requirements: data.requirements
          ? Array.isArray(data.requirements)
            ? data.requirements
            : typeof data.requirements === "string"
            ? data.requirements.split("\n").filter(Boolean)
            : []
          : [],
        responsibilities: data.responsibilities
          ? Array.isArray(data.responsibilities)
            ? data.responsibilities
            : typeof data.responsibilities === "string"
            ? data.responsibilities.split("\n").filter(Boolean)
            : []
          : [],
        benefits: data.benefits
          ? Array.isArray(data.benefits)
            ? data.benefits
            : typeof data.benefits === "string"
            ? data.benefits.split("\n").filter(Boolean)
            : []
          : [],
        skills: data.required_skills || data.skills || [],
        companyInfo: {
          name:
            data.company?.company_name ||
            data.company_name ||
            "Unknown Company",
          industry: data.company?.industry || data.industry || "Not specified",
          size: data.company?.size || data.company_size || "Not specified",
          website: data.company?.website || data.company_website || "#",
          about:
            data.company?.about ||
            data.company_description ||
            "No description available",
          rating: data.company?.rating || data.company_rating || 4.0,
          reviews: data.company?.reviews_count || 0,
          founded: data.company?.founded_year || "Unknown",
          headquarters:
            data.company?.headquarters || data.company_location || "Unknown",
        },
        applicants: data.applicants_count || data.total_applicants || 0,
        views: data.views_count || 0,
        urgent: data.is_urgent || data.featured || false,
        featured: data.featured || false,
        remote: data.is_remote || data.remote_work || false,
        application_deadline: data.deadline || data.application_deadline,
        remote_policy:
          data.remote_policy || (data.is_remote ? "Remote" : "On-site"),
        experience_level:
          data.experience_level || data.experience || "Not specified",
        education: data.education_level || data.education || "Not specified",
        saved: data.saved || false, // Use saved from job object
      };

      setJob(transformedJob);

      if (isAuthenticated()) setUserInfo(getUserInfo());
    } catch (err) {
      console.error("Error fetching job details:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Handle save/unsave job
  const handleSaveJob = async () => {
    if (!isAuthenticated()) {
      toast.info("Please login to save jobs", { position: "top-center" });
      router.push("/login");
      return;
    }

    try {
      const newSavedState = !job.saved;
      await jobService.patchJob(job.id, { saved: newSavedState });
      setJob({ ...job, saved: newSavedState });

      toast.success(newSavedState ? "Job saved!" : "Job removed from saved", {
        position: "top-center",
      });
    } catch (err) {
      console.error("Error saving job:", err);
      setJob({ ...job, saved: !job.saved }); // optimistic update
      toast.error("Failed to update saved status", { position: "top-center" });
    }
  };

  // Handle apply button click
  const handleApplyClick = () => {
    if (!isAuthenticated()) {
      toast.info("Please login to apply for jobs", { position: "top-center" });
      router.push("/login");
      return;
    }

    if (userInfo && userInfo.user_type !== "jobseeker") {
      toast.error("Only job seekers can apply for jobs", {
        position: "top-center",
      });
      return;
    }

    setIsApplying(true);
  };

  const handleApplicationSuccess = () => {
    fetchJobDetails();
    setIsApplying(false);
  };

  const handleShareJob = () => {
    navigator.clipboard.writeText(window.location.href);
    toast.success("Job link copied to clipboard!", { position: "top-center" });
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Not specified";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      });
    } catch (e) {
      return dateString;
    }
  };

  useEffect(() => {
    if (params.id) fetchJobDetails();
  }, [params.id]);

  useEffect(() => {
    if (isAuthenticated()) setUserInfo(getUserInfo());
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-red-600 animate-spin mx-auto mb-4" />
          <h2 className="text-lg font-medium text-gray-900 dark:text-white">
            Loading job details...
          </h2>
        </div>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
        <div className="max-w-7xl mx-auto px-4">
          <button
            onClick={() => router.back()}
            className="flex items-center text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 mb-6"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Jobs
          </button>

          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-8 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
              {error ? "Error Loading Job" : "Job Not Found"}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {error ||
                "The job you're looking for doesn't exist or has been removed."}
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => router.push("/find-jobs")}
                className="px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors font-medium"
              >
                Browse Other Jobs
              </button>
              <button
                onClick={() => router.push("/")}
                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
              >
                Go Home
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Back Button */}
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 mb-6"
        >
          <ArrowLeft className="w-5 h-5 mr-2" />
          Back to Jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Job Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Job Header Card */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-6">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                      {job.title}
                    </h1>
                    <div className="flex gap-2">
                      {job.urgent && (
                        <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold rounded">
                          URGENT
                        </span>
                      )}
                      {job.featured && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400 text-xs font-bold rounded">
                          FEATURED
                        </span>
                      )}
                      {job.remote && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold rounded">
                          REMOTE
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Building className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                      <span className="text-lg text-red-600 dark:text-red-400 font-medium">
                        {job.company}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-500 fill-current mr-1" />
                      <span className="text-gray-600 dark:text-gray-400 text-sm">
                        {job.companyInfo.rating} ({job.companyInfo.reviews}{" "}
                        reviews)
                      </span>
                    </div>
                  </div>

                  {/* Quick Stats */}
                  <div className="flex flex-wrap gap-4">
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        {job.applicants} applicants
                      </span>
                    </div>
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <Eye className="w-4 h-4 mr-2" />
                      <span className="text-sm">{job.views} views</span>
                    </div>
                    <div className="flex items-center text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm">
                        Posted {formatDate(job.posted)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveJob}
                    className={`p-2 rounded-lg flex items-center gap-2 ${
                      job.saved
                        ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400"
                        : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                    }`}
                  >
                    <Bookmark
                      className={`w-5 h-5 ${job.saved ? "fill-current" : ""}`}
                    />
                  </button>
                  <button
                    onClick={handleShareJob}
                    className="p-2 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    <Share2 className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Job Quick Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <MapPin className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Location
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {job.location}
                    </p>
                    {job.remote_policy && (
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {job.remote_policy}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <DollarSign className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Salary
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {job.salary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <Briefcase className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Type
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {job.type}
                    </p>
                  </div>
                </div>

                <div className="flex items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <GraduationCap className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-3 flex-shrink-0" />
                  <div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Experience
                    </p>
                    <p className="font-medium text-gray-900 dark:text-white">
                      {job.experience_level}
                    </p>
                  </div>
                </div>
              </div>

              {/* Apply Button */}
              <button
                onClick={handleApplyClick}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isAuthenticated() ? (
                  <>
                    <FileText className="w-5 h-5" />
                    Apply Now
                  </>
                ) : (
                  "Login to Apply"
                )}
              </button>
            </div>

            {/* Job Description */}
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Job Description
              </h2>
              <div className="prose prose-gray dark:prose-invert max-w-none">
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  {job.description}
                </p>

                {job.responsibilities.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                      Responsibilities:
                    </h3>
                    <ul className="space-y-2">
                      {job.responsibilities.map((resp, i) => (
                        <li key={i} className="flex items-start">
                          <ChevronRight className="w-5 h-5 text-red-600 mr-2 mt-1 flex-shrink-0" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {resp}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.requirements.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                      Requirements:
                    </h3>
                    <ul className="space-y-2">
                      {job.requirements.map((req, i) => (
                        <li key={i} className="flex items-start">
                          <ChevronRight className="w-5 h-5 text-red-600 mr-2 mt-1 flex-shrink-0" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {req}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.benefits.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                      Benefits:
                    </h3>
                    <ul className="space-y-2">
                      {job.benefits.map((benefit, i) => (
                        <li key={i} className="flex items-start">
                          <CheckCircle className="w-5 h-5 text-green-500 mr-2 mt-1 flex-shrink-0" />
                          <span className="text-gray-600 dark:text-gray-400">
                            {benefit}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {job.skills.length > 0 && (
                  <div className="mb-6">
                    <h3 className="font-bold text-gray-900 dark:text-white mb-3">
                      Required Skills:
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {job.skills.map((skill, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-full text-gray-700 dark:text-gray-300 text-sm"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Company Info */}
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Company Info
              </h2>
              <div className="space-y-2">
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Industry:
                  </span>{" "}
                  {job.companyInfo.industry}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Size:
                  </span>{" "}
                  {job.companyInfo.size}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Founded:
                  </span>{" "}
                  {job.companyInfo.founded}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Headquarters:
                  </span>{" "}
                  {job.companyInfo.headquarters}
                </p>
                <p className="text-gray-600 dark:text-gray-400">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    Website:
                  </span>{" "}
                  <a
                    href={job.companyInfo.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-red-600 dark:text-red-400 hover:underline"
                  >
                    {job.companyInfo.website}
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Job Application Modal */}
        {isApplying && job && (
          <JobApplicationModal
            isOpen={isApplying}
            job={job}
            userInfo={userInfo}
            onClose={() => setIsApplying(false)}
            onSuccess={handleApplicationSuccess}
          />
        )}
      </div>
    </div>
  );
}
