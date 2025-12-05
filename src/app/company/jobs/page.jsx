"use client";
import { useState, useEffect, useCallback } from "react";
import {
  Briefcase,
  Search,
  Plus,
  Edit,
  Trash2,
  MapPin,
  Users,
  DollarSign,
  Clock,
  X as XIcon,
  Save,
  Check,
  Loader2,
  AlertCircle,
  Calendar,
  Shield,
} from "lucide-react";
import { jobService } from "@/api/jobService";
import { authService } from "@/api/authService";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

export default function CompanyJobsPage() {
  const [jobs, setJobs] = useState([]);
  const [companyJobs, setCompanyJobs] = useState([]);
  const [isJobModalOpen, setIsJobModalOpen] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const router = useRouter();

  const [newJob, setNewJob] = useState({
    title: "",
    description: "",
    salary: "",
    location: "",
    job_type: "Full-time",
    requirements: "",
    responsibilities: "",
    benefits: "",
    company_info: "",
    urgent: false,
    application_deadline: "",
    remote_policy: "On-site",
    experience_level: "Entry",
    education: "",
  });

  // Get current company info
  useEffect(() => {
    const getUserInfo = () => {
      const user = authService.getUser();
      if (!user) {
        setError("Please login to access this page");
        toast.error("Authentication required", { position: "top-center" });
        router.push("/login");
        return;
      }
      if (user.user_type !== "company") {
        setError("Access denied. Only company users can manage jobs.");
        toast.error("Access denied", { position: "top-center" });
        router.push("/");
        return;
      }
      setCurrentUser(user);
      return user;
    };
    getUserInfo();
  }, [router]);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const token = authService.getToken();
      const user = authService.getUser();
      if (!token || !user) {
        setError("Authentication required. Please login to view your jobs.");
        toast.error("Please login to view your jobs", {
          position: "top-center",
        });
        setLoading(false);
        return;
      }
      if (user.user_type !== "company") {
        setError("Access denied. Only company users can manage jobs.");
        toast.error("Access denied. Only company users can manage jobs.", {
          position: "top-center",
        });
        setLoading(false);
        return;
      }

      const response = await jobService.getCompanyJobs();

      // Extract jobs from results array (paginated response)
      const allJobs = response.results || response || [];

      const transformedJobs = allJobs.map((job) => ({
        id: job.id,
        title: job.title,
        description: job.description,
        salary: job.salary || "Not specified",
        location: job.location || "Not specified",
        job_type: job.job_type || "Full-time",
        posted: formatDate(job.posted || job.created_at),
        requirements: job.requirements || "",
        responsibilities: job.responsibilities || "",
        benefits: job.benefits || "",
        company_info: job.company_info || "",
        applicants_count: job.applicants_count || 0,
        urgent: Boolean(job.urgent),
        application_deadline: job.application_deadline || "",
        remote_policy: job.remote_policy || "On-site",
        experience_level: job.experience_level || "Entry",
        education: job.education || "",
        status: determineJobStatus(job),
        closed: Boolean(job.closed),
        company: job.company_id || job.company, // Handle both fields
        company_username: job.company_username,
        company_name: job.company_name,
      }));

      setJobs(transformedJobs);

      const filteredCompanyJobs = transformedJobs.filter((job) => {
        const companyId = user.company_id || user.company || user.id;
        const companyUsername = user.username || user.company_username;

        // Match by company_id first (from API response)
        if (
          job.company &&
          companyId &&
          job.company.toString() === companyId.toString()
        )
          return true;

        // Match by company username
        if (
          job.company_username &&
          companyUsername &&
          job.company_username.toLowerCase() === companyUsername.toLowerCase()
        )
          return true;

        // Match by company name
        if (
          job.company_name &&
          user.company_name &&
          job.company_name.toLowerCase() === user.company_name.toLowerCase()
        )
          return true;

        console.warn("Job ownership unclear:", { job, user });
        return false;
      });

      setCompanyJobs(filteredCompanyJobs);
      if (filteredCompanyJobs.length < transformedJobs.length) {
        console.warn(
          `Filtered out ${
            transformedJobs.length - filteredCompanyJobs.length
          } jobs not belonging to your company`
        );
      }
    } catch (err) {
      console.error("Error fetching jobs:", err);
      setError(err.message || "Failed to load jobs");
      toast.error(err.message || "Failed to load jobs", {
        position: "top-center",
      });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) fetchJobs();
  }, [currentUser, fetchJobs]);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });
    } catch {
      return "N/A";
    }
  };

  const determineJobStatus = (job) => {
    if (job.closed) return "closed";
    if (job.application_deadline) {
      try {
        const deadline = new Date(job.application_deadline);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (deadline < today) return "closed";
      } catch {}
    }
    return "active";
  };

  const filteredJobs = companyJobs.filter((job) => {
    const matchesSearch =
      job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.location.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === "all" || job.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const handleAddJob = () => {
    setEditingJob(null);
    setNewJob({
      title: "",
      description: "",
      salary: "",
      location: "",
      job_type: "Full-time",
      requirements: "",
      responsibilities: "",
      benefits: "",
      company_info: "",
      urgent: false,
      application_deadline: "",
      remote_policy: "On-site",
      experience_level: "Entry",
      education: "",
    });
    setIsJobModalOpen(true);
  };

  const verifyJobOwnership = (job, user) => {
    if (!user || user.user_type !== "company") return false;
    const companyId = user.company_id || user.company || user.id;
    const companyUsername = user.username || user.company_username;

    if (
      job.company &&
      companyId &&
      job.company.toString() === companyId.toString()
    )
      return true;

    if (
      job.company_username &&
      companyUsername &&
      job.company_username.toLowerCase() === companyUsername.toLowerCase()
    )
      return true;

    return false;
  };

  const handleEditJob = (job) => {
    const user = authService.getUser();
    if (!verifyJobOwnership(job, user)) {
      toast.error("You can only edit jobs posted by your company", {
        position: "top-center",
      });
      return;
    }
    setEditingJob(job);
    setNewJob({
      title: job.title,
      description: job.description,
      salary: job.salary === "Not specified" ? "" : job.salary,
      location: job.location === "Not specified" ? "" : job.location,
      job_type: job.job_type,
      requirements: job.requirements || "",
      responsibilities: job.responsibilities || "",
      benefits: job.benefits || "",
      company_info: job.company_info || "",
      urgent: job.urgent || false,
      application_deadline: job.application_deadline || "",
      remote_policy: job.remote_policy || "On-site",
      experience_level: job.experience_level || "Entry",
      education: job.education || "",
    });
    setIsJobModalOpen(true);
  };

  const handleDeleteJob = async (jobId) => {
    const jobToDelete = jobs.find((job) => job.id === jobId);
    const user = authService.getUser();
    if (!verifyJobOwnership(jobToDelete, user)) {
      toast.error("You can only delete jobs posted by your company", {
        position: "top-center",
      });
      return;
    }
    if (!confirm("Are you sure you want to delete this job posting?")) return;
    try {
      const token = authService.getToken();
      if (!token) {
        toast.error("Authentication required. Please login again.", {
          position: "top-center",
        });
        return;
      }
      await jobService.deleteJob(jobId);
      setCompanyJobs(companyJobs.filter((job) => job.id !== jobId));
      setJobs(jobs.filter((job) => job.id !== jobId));
      toast.success("Job deleted successfully!", { position: "top-center" });
    } catch (error) {
      console.error("Error deleting job:", error);
      toast.error(error.message || "Failed to delete job", {
        position: "top-center",
      });
    }
  };

  const handleSaveJob = async () => {
    if (
      !newJob.title.trim() ||
      !newJob.description.trim() ||
      !newJob.location.trim() ||
      !newJob.job_type.trim()
    ) {
      toast.error("Please fill in all required fields", {
        position: "top-center",
      });
      return;
    }
    try {
      setSaving(true);
      const token = authService.getToken();
      const user = authService.getUser();
      if (!token || !user) {
        toast.error("Authentication required. Please login to post a job.", {
          position: "top-center",
        });
        return;
      }
      if (user.user_type !== "company") {
        toast.error("Only company users can post jobs.", {
          position: "top-center",
        });
        return;
      }

      const jobData = {
        title: newJob.title.trim(),
        description: newJob.description.trim(),
        salary: newJob.salary.trim(),
        location: newJob.location.trim(),
        job_type: newJob.job_type.trim(),
        requirements: newJob.requirements.trim(),
        responsibilities: newJob.responsibilities.trim(),
        benefits: newJob.benefits.trim(),
        company_info: newJob.company_info.trim(),
        urgent: newJob.urgent,
        application_deadline: newJob.application_deadline || null,
        remote_policy: newJob.remote_policy.trim(),
        experience_level: newJob.experience_level.trim(),
        education: newJob.education.trim(),
      };

      let savedJob;
      if (editingJob) {
        if (!verifyJobOwnership(editingJob, user)) {
          toast.error("You can only edit jobs posted by your company", {
            position: "top-center",
          });
          return;
        }
        savedJob = await jobService.updateJob(editingJob.id, jobData);
        setCompanyJobs(
          companyJobs.map((job) =>
            job.id === editingJob.id
              ? {
                  ...savedJob,
                  status: determineJobStatus(savedJob),
                  posted: formatDate(savedJob.posted),
                  company: user.company_id || user.company || user.id,
                  company_username: user.username,
                  company_name: user.company_name,
                }
              : job
          )
        );
        setJobs(
          jobs.map((job) =>
            job.id === editingJob.id
              ? {
                  ...savedJob,
                  status: determineJobStatus(savedJob),
                  posted: formatDate(savedJob.posted),
                  company: user.company_id || user.company || user.id,
                  company_username: user.username,
                  company_name: user.company_name,
                }
              : job
          )
        );
        toast.success("Job updated successfully!", { position: "top-center" });
      } else {
        savedJob = await jobService.createJob(jobData);
        const newJobWithCompany = {
          ...savedJob,
          status: "active",
          posted: formatDate(savedJob.posted),
          company: user.company_id || user.company || user.id,
          company_username: user.username,
          company_name: user.company_name,
        };
        setCompanyJobs([newJobWithCompany, ...companyJobs]);
        setJobs([newJobWithCompany, ...jobs]);
        toast.success("Job posted successfully!", { position: "top-center" });
      }
      setIsJobModalOpen(false);
      setEditingJob(null);
    } catch (error) {
      console.error("Error saving job:", error);
      toast.error(error.message || "Failed to save job", {
        position: "top-center",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleJobStatus = async (jobId, currentStatus) => {
    try {
      const token = authService.getToken();
      const user = authService.getUser();
      if (!token || !user) {
        toast.error("Authentication required. Please login again.", {
          position: "top-center",
        });
        return;
      }
      const jobToUpdate = jobs.find((job) => job.id === jobId);
      if (!verifyJobOwnership(jobToUpdate, user)) {
        toast.error("You can only update jobs posted by your company", {
          position: "top-center",
        });
        return;
      }
      const newStatus = currentStatus === "active" ? "closed" : "active";
      await jobService.patchJob(jobId, { closed: newStatus === "closed" });
      setCompanyJobs(
        companyJobs.map((job) =>
          job.id === jobId
            ? { ...job, status: newStatus, closed: newStatus === "closed" }
            : job
        )
      );
      setJobs(
        jobs.map((job) =>
          job.id === jobId
            ? { ...job, status: newStatus, closed: newStatus === "closed" }
            : job
        )
      );
      toast.success(`Job ${newStatus === "closed" ? "closed" : "reopened"}`, {
        position: "top-center",
      });
    } catch (error) {
      console.error("Error updating job status:", error);
      toast.error(error.message || "Failed to update job status", {
        position: "top-center",
      });
    }
  };

  const getJobStatusColor = (status) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400";
      case "closed":
        return "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400";
    }
  };

  if (loading)
    return (
      <div className="min-h-[400px] flex items-center justify-center">
        <Loader2 className="w-12 h-12 text-red-600 animate-spin mx-auto mb-4" />
        <h2 className="text-lg font-medium text-gray-900 dark:text-white">
          Loading your jobs...
        </h2>
      </div>
    );

  if (error && companyJobs.length === 0)
    return (
      <div className="min-h-[400px] flex flex-col items-center justify-center p-6">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
          Unable to Load Jobs
        </h3>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-6 max-w-md">
          {error}
        </p>
        <div className="flex gap-4">
          <button
            onClick={fetchJobs}
            className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Try Again
          </button>
          <button
            onClick={() => {
              authService.clearAuth();
              router.push("/login");
            }}
            className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
          >
            Go to Login
          </button>
        </div>
      </div>
    );

  return (
    <div className="space-y-6">
      {/* Company Info Banner */}
      {currentUser && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 dark:from-gray-800 dark:to-gray-700 border border-red-100 dark:border-gray-700 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
            <div>
              <h3 className="font-semibold text-gray-900 dark:text-white">
                {currentUser.company_name || currentUser.username}'s Job Portal
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                You can only view and manage jobs posted by your company
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Header with Search and Add Button */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="flex-1 max-w-md w-full">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search your jobs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
            />
          </div>
        </div>
        <div className="flex gap-4 w-full sm:w-auto">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white w-full sm:w-auto"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="closed">Closed</option>
          </select>
          <button
            onClick={handleAddJob}
            className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 whitespace-nowrap transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={!!error || loading}
          >
            <Plus className="w-5 h-5" />
            Post New Job
          </button>
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Your Jobs
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {companyJobs.length}
              </p>
            </div>
            <Briefcase className="w-8 h-8 text-red-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Active Jobs
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {companyJobs.filter((job) => job.status === "active").length}
              </p>
            </div>
            <Users className="w-8 h-8 text-green-500" />
          </div>
        </div>
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Total Applicants
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {companyJobs.reduce(
                  (sum, job) => sum + (job.applicants_count || 0),
                  0
                )}
              </p>
            </div>
            <Users className="w-8 h-8 text-blue-500" />
          </div>
        </div>
      </div>

      {/* Jobs Grid */}
      <div className="grid gap-4">
        {filteredJobs.length > 0 ? (
          filteredJobs.map((job) => (
            <div
              key={job.id}
              className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-shadow"
            >
              <div className="flex flex-col sm:flex-row justify-between items-start mb-4 gap-4">
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                    {job.title}
                  </h3>
                  <div className="flex flex-wrap gap-3 mb-3">
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <MapPin className="w-4 h-4 mr-1" />
                      {job.location}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Users className="w-4 h-4 mr-1" />
                      {job.applicants_count} applicants
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <DollarSign className="w-4 h-4 mr-1" />
                      {job.salary}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Clock className="w-4 h-4 mr-1" />
                      {job.job_type}
                    </div>
                    <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                      <Calendar className="w-4 h-4 mr-1" />
                      Posted: {job.posted}
                    </div>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span
                    className={`px-3 py-1 text-sm rounded-full font-medium ${getJobStatusColor(
                      job.status
                    )}`}
                  >
                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                  </span>
                  {job.urgent && (
                    <span className="px-3 py-1 text-xs rounded-full bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400">
                      Urgent
                    </span>
                  )}
                </div>
              </div>

              <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                {job.description}
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => handleEditJob(job)}
                  className="flex-1 py-2 px-4 bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 flex items-center justify-center gap-2 font-medium transition-colors"
                >
                  <Edit className="w-4 h-4" />
                  Edit
                </button>
                <button
                  onClick={() => toggleJobStatus(job.id, job.status)}
                  className="flex-1 py-2 px-4 bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400 rounded-lg hover:bg-yellow-100 dark:hover:bg-yellow-900/30 font-medium flex items-center justify-center gap-2 transition-colors"
                >
                  {job.status === "active" ? (
                    <>
                      <XIcon className="w-4 h-4" />
                      Close
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Reopen
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDeleteJob(job.id)}
                  className="py-2 px-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 flex items-center justify-center gap-2 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12">
            <Briefcase className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 dark:text-gray-400 mb-2">
              No jobs found
            </h3>
            <p className="text-gray-500 dark:text-gray-400 mb-4">
              {searchTerm
                ? "Try adjusting your search"
                : "Post your first job to get started"}
            </p>
            <button
              onClick={handleAddJob}
              className="bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-lg flex items-center gap-2 mx-auto transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!!error}
            >
              <Plus className="w-5 h-5" />
              Post New Job
            </button>
          </div>
        )}
      </div>

      {/* Job Modal - remains the same as your original */}
      {isJobModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 overflow-y-auto p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-6 rounded-t-2xl">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {editingJob ? "Edit Job" : "Post New Job"}
                </h2>
                <button
                  onClick={() => setIsJobModalOpen(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
                >
                  <XIcon className="w-5 h-5 text-gray-500 dark:text-gray-400" />
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mt-2">
                Fill in the job details below
              </p>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-6">
              {/* Job Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Title */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Job Title *
                    </label>
                    <input
                      type="text"
                      value={newJob.title}
                      onChange={(e) =>
                        setNewJob({ ...newJob, title: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                      placeholder="e.g., Senior Software Engineer"
                    />
                  </div>

                  {/* Location */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      value={newJob.location}
                      onChange={(e) =>
                        setNewJob({ ...newJob, location: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                      placeholder="e.g., New York, NY or Remote"
                    />
                  </div>

                  {/* Salary */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Salary
                    </label>
                    <input
                      type="text"
                      value={newJob.salary}
                      onChange={(e) =>
                        setNewJob({ ...newJob, salary: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                      placeholder="e.g., $80,000 - $120,000"
                    />
                  </div>

                  {/* Job Type */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Job Type *
                    </label>
                    <select
                      value={newJob.job_type}
                      onChange={(e) =>
                        setNewJob({ ...newJob, job_type: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="Full-time">Full-time</option>
                      <option value="Part-time">Part-time</option>
                      <option value="Contract">Contract</option>
                      <option value="Internship">Internship</option>
                      <option value="Temporary">Temporary</option>
                      <option value="Freelance">Freelance</option>
                    </select>
                  </div>

                  {/* Remote Policy */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Remote Policy
                    </label>
                    <select
                      value={newJob.remote_policy}
                      onChange={(e) =>
                        setNewJob({ ...newJob, remote_policy: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="On-site">On-site</option>
                      <option value="Remote">Remote</option>
                      <option value="Hybrid">Hybrid</option>
                    </select>
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Experience Level */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Experience Level
                    </label>
                    <select
                      value={newJob.experience_level}
                      onChange={(e) =>
                        setNewJob({
                          ...newJob,
                          experience_level: e.target.value,
                        })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    >
                      <option value="Entry">Entry Level</option>
                      <option value="Mid">Mid Level</option>
                      <option value="Senior">Senior Level</option>
                      <option value="Executive">Executive</option>
                    </select>
                  </div>

                  {/* Education */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Education
                    </label>
                    <input
                      type="text"
                      value={newJob.education}
                      onChange={(e) =>
                        setNewJob({ ...newJob, education: e.target.value })
                      }
                      className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                      placeholder="e.g., Bachelor's Degree in Computer Science"
                    />
                  </div>

                  {/* Application Deadline */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Application Deadline
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" />
                      <input
                        type="date"
                        value={newJob.application_deadline}
                        onChange={(e) =>
                          setNewJob({
                            ...newJob,
                            application_deadline: e.target.value,
                          })
                        }
                        className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        min={new Date().toISOString().split("T")[0]}
                      />
                    </div>
                  </div>

                  {/* Urgent Toggle */}
                  <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <AlertCircle className="w-5 h-5 text-red-500" />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">
                          Mark as Urgent
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Highlight this job for immediate hiring
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setNewJob({ ...newJob, urgent: !newJob.urgent })
                      }
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        newJob.urgent
                          ? "bg-red-600"
                          : "bg-gray-300 dark:bg-gray-600"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          newJob.urgent ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>

              {/* Full-width fields */}
              <div className="space-y-6">
                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Job Description *
                  </label>
                  <textarea
                    value={newJob.description}
                    onChange={(e) =>
                      setNewJob({ ...newJob, description: e.target.value })
                    }
                    rows={4}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                    placeholder="Describe the job responsibilities, qualifications, and what makes this role exciting..."
                  />
                </div>

                {/* Requirements */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Requirements
                  </label>
                  <textarea
                    value={newJob.requirements}
                    onChange={(e) =>
                      setNewJob({ ...newJob, requirements: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                    placeholder="List the skills, experience, and qualifications required..."
                  />
                  <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                    Separate requirements with new lines or bullet points
                  </p>
                </div>

                {/* Responsibilities */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Responsibilities
                  </label>
                  <textarea
                    value={newJob.responsibilities}
                    onChange={(e) =>
                      setNewJob({ ...newJob, responsibilities: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                    placeholder="Describe the day-to-day tasks and responsibilities..."
                  />
                </div>

                {/* Benefits */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Benefits
                  </label>
                  <textarea
                    value={newJob.benefits}
                    onChange={(e) =>
                      setNewJob({ ...newJob, benefits: e.target.value })
                    }
                    rows={3}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                    placeholder="List the benefits and perks (health insurance, remote work, etc.)..."
                  />
                </div>

                {/* Company Info */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    About Our Company
                  </label>
                  <textarea
                    value={newJob.company_info}
                    onChange={(e) =>
                      setNewJob({ ...newJob, company_info: e.target.value })
                    }
                    rows={2}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
                    placeholder="Tell candidates about your company culture and values..."
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-6 rounded-b-2xl">
              <div className="flex justify-end gap-4">
                <button
                  onClick={() => setIsJobModalOpen(false)}
                  className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveJob}
                  disabled={saving}
                  className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium flex items-center gap-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-5 h-5" />
                      {editingJob ? "Update Job" : "Post Job"}
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
