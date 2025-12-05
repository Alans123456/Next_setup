"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  DollarSign,
  Clock,
  Users,
  Star,
  Bookmark,
  Building,
  Search,
  Briefcase,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { jobService } from "@/api/jobService"; // Your existing job service
import JobApplicationModal from "@/Components/JobApplicationModal"; // Import the modal

export default function FindJobsPage() {
  const router = useRouter();
  const [isApplying, setIsApplying] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [jobs, setJobs] = useState([]);

  const [filters, setFilters] = useState({
    jobType: "all",
    salaryRange: "all",
    location: "",
    experience: "all",
    sortBy: "newest",
    searchQuery: "",
  });

  // Fetch jobs from API using your existing jobService
  const fetchJobs = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get all jobs (your jobService uses api/jobs/)
      const data = await jobService.getAllJobs();

      // Transform API data to match frontend structure
      const transformedJobs = data.map((job) => ({
        id: job.id,
        title: job.title,
        company:
          job.company?.company_username ||
          job.company_info?.name ||
          "Unknown Company",
        location: job.location || "Not specified",
        salary: job.salary || "Not specified",
        type: job.job_type || "Full-time",
        posted: job.posted
          ? new Date(job.posted).toISOString().split("T")[0]
          : "2025-11-29",
        description: job.description,
        requirements: job.requirements || [],
        benefits: job.benefits || [],
        companyInfo: job.company_info || {
          name: job.company?.company_name || "Unknown Company",
          industry: job.company?.industry || "Not specified",
          size: job.company?.size || "Not specified",
          website: job.company?.website || "#",
          about: job.company?.about || "No description available",
          rating: 4.0,
          reviews: 0,
        },
        applicants: job.applicants_count || 0,
        saved: job.saved || false,
        urgent: job.urgent || false,
        application_deadline: job.application_deadline,
        remote_policy: job.remote_policy,
        experience_level: job.experience_level,
        education: job.education,
        // Keep original job data for reference
        _raw: job,
      }));

      // Apply local filtering
      let filtered = transformedJobs;

      if (filters.jobType !== "all") {
        filtered = filtered.filter((job) => job.type === filters.jobType);
      }

      if (filters.location) {
        filtered = filtered.filter((job) =>
          job.location.toLowerCase().includes(filters.location.toLowerCase())
        );
      }

      if (filters.experience !== "all") {
        filtered = filtered.filter((job) => {
          if (!job.experience_level) return true;
          const level = job.experience_level.toLowerCase();
          if (filters.experience === "entry") {
            return (
              level.includes("entry") ||
              level.includes("junior") ||
              !level.includes("senior")
            );
          }
          if (filters.experience === "senior") {
            return (
              level.includes("senior") ||
              level.includes("lead") ||
              level.includes("principal")
            );
          }
          return true;
        });
      }

      if (filters.searchQuery) {
        const query = filters.searchQuery.toLowerCase();
        filtered = filtered.filter(
          (job) =>
            job.title.toLowerCase().includes(query) ||
            job.company.toLowerCase().includes(query) ||
            job.description.toLowerCase().includes(query)
        );
      }

      // Apply local salary filtering
      if (filters.salaryRange !== "all") {
        filtered = filtered.filter((job) => {
          const salary = extractSalary(job.salary);
          switch (filters.salaryRange) {
            case "30-50":
              return salary >= 30000 && salary <= 50000;
            case "50-75":
              return salary >= 50000 && salary <= 75000;
            case "75-100":
              return salary >= 75000 && salary <= 100000;
            case "100-150":
              return salary >= 100000 && salary <= 150000;
            case "150+":
              return salary >= 150000;
            default:
              return true;
          }
        });
      }

      // Apply local sorting
      filtered.sort((a, b) => {
        switch (filters.sortBy) {
          case "newest":
            return new Date(b.posted) - new Date(a.posted);
          case "salary_high":
            return extractSalary(b.salary) - extractSalary(a.salary);
          case "applicants_low":
            return a.applicants - b.applicants;
          default:
            return 0;
        }
      });

      setJobs(filtered);
    } catch (err) {
      setError(err.message);
      console.error("Error fetching jobs:", err);
      // Fallback to dummy data if API fails (for development)
      if (process.env.NODE_ENV === "development") {
        setJobs(getFallbackJobs());
        setError(null);
      }
    } finally {
      setLoading(false);
    }
  };

  // Helper function to extract numeric salary from string
  const extractSalary = (salaryString) => {
    if (!salaryString || salaryString === "Not specified") return 0;
    // Extract first number from salary string (e.g., "$120,000 - $150,000" -> 120000)
    const match = salaryString.match(/\$?([\d,]+)/);
    if (match) {
      return parseInt(match[1].replace(/,/g, ""), 10);
    }
    return 0;
  };

  // Fallback dummy data (similar to your original)
  const getFallbackJobs = () => [
    {
      id: 1,
      title: "Senior React Developer",
      company: "TechCorp Inc.",
      location: "San Francisco, CA",
      salary: "$120,000 - $150,000",
      type: "Full-time",
      posted: "2025-11-29",
      description: "We're looking for an experienced React developer...",
      requirements: [
        "5+ years of React experience",
        "Strong TypeScript knowledge",
      ],
      benefits: ["Health insurance", "Remote work options"],
      companyInfo: {
        name: "TechCorp Inc.",
        industry: "Technology",
        size: "500-1000 employees",
        rating: 4.5,
        reviews: 128,
      },
      applicants: 42,
      saved: false,
      urgent: true,
    },
    // Add more dummy jobs as needed
  ];

  // Initial fetch and refetch when filters change
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchJobs();
    }, 300); // Debounce

    return () => clearTimeout(timer);
  }, [filters]);

  const handleApply = (jobId, e) => {
    e.stopPropagation();
    const job = jobs.find((j) => j.id === jobId);
    if (job) {
      setSelectedJob(job);
      setIsApplying(true);
    }
  };

  // Callback when application is submitted successfully
  const handleApplicationSuccess = () => {
    // Refresh jobs to update applicant count
    fetchJobs();
  };

  const handleSaveJob = async (jobId, e) => {
    e.stopPropagation();

    try {
      const job = jobs.find((j) => j.id === jobId);
      const newSavedState = !job.saved;

      // Use your existing patchJob method
      await jobService.patchJob(jobId, { saved: newSavedState });

      // Update local state
      setJobs(
        jobs.map((job) =>
          job.id === jobId ? { ...job, saved: newSavedState } : job
        )
      );
    } catch (err) {
      console.error("Error updating saved status:", err);
      // Update UI optimistically even if API fails
      setJobs(
        jobs.map((job) =>
          job.id === jobId ? { ...job, saved: !job.saved } : job
        )
      );
    }
  };

  const handleFilterChange = (filterType, value) => {
    setFilters((prev) => ({ ...prev, [filterType]: value }));
  };

  const handleViewJobDetails = (jobId) => {
    router.push(`/jobseeker/${jobId}`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Find My Job
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Browse and apply to the perfect job for your career
        </p>
      </div>

      {/* Search and Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search by job title, company..."
              value={filters.searchQuery}
              onChange={(e) =>
                handleFilterChange("searchQuery", e.target.value)
              }
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
            />
          </div>
        </div>

        {/* Filter Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Job Type
            </label>
            <select
              value={filters.jobType}
              onChange={(e) => handleFilterChange("jobType", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Location
            </label>
            <input
              type="text"
              placeholder="City or Remote"
              value={filters.location}
              onChange={(e) => handleFilterChange("location", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Experience
            </label>
            <select
              value={filters.experience}
              onChange={(e) => handleFilterChange("experience", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Levels</option>
              <option value="entry">Entry Level</option>
              <option value="mid">Mid Level</option>
              <option value="senior">Senior</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Salary Range
            </label>
            <select
              value={filters.salaryRange}
              onChange={(e) =>
                handleFilterChange("salaryRange", e.target.value)
              }
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="all">All Ranges</option>
              <option value="30-50">$30K - $50K</option>
              <option value="50-75">$50K - $75K</option>
              <option value="75-100">$75K - $100K</option>
              <option value="100-150">$100K - $150K</option>
              <option value="150+">$150K+</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Sort By
            </label>
            <select
              value={filters.sortBy}
              onChange={(e) => handleFilterChange("sortBy", e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
            >
              <option value="newest">Newest</option>
              <option value="salary_high">Highest Salary</option>
              <option value="applicants_low">Least Competitive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center py-12">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
          <span className="ml-3 text-gray-600 dark:text-gray-400">
            Loading jobs...
          </span>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-2xl p-6">
          <div className="flex items-center text-red-800 dark:text-red-300 mb-3">
            <AlertCircle className="w-5 h-5 mr-2" />
            <span className="font-medium">Error loading jobs</span>
          </div>
          <p className="text-red-700 dark:text-red-400 text-sm">{error}</p>
          <button
            onClick={fetchJobs}
            className="mt-4 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Retry
          </button>
        </div>
      )}

      {/* Job Listings */}
      {!loading && !error && (
        <div className="space-y-4">
          {jobs.length > 0 ? (
            jobs.map((job) => (
              <div
                key={job.id}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 hover:shadow-lg transition-all cursor-pointer shadow-sm group"
                onClick={() => handleViewJobDetails(job.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-red-100 to-orange-100 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                      <Building className="w-6 h-6 text-red-600 dark:text-red-400" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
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
                      <div className="flex items-center gap-2 mt-2">
                        <Star className="w-4 h-4 text-yellow-500 fill-current" />
                        <span className="text-sm ml-1 text-gray-600 dark:text-gray-400">
                          {job.companyInfo.rating || 4.0} (
                          {job.companyInfo.reviews || 0})
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleSaveJob(job.id, e)}
                      className={`p-2 rounded-full ${
                        job.saved
                          ? "text-red-500 bg-red-50 dark:bg-red-900/20"
                          : "text-gray-400 hover:text-red-500 hover:bg-gray-50 dark:hover:bg-gray-700"
                      }`}
                    >
                      <Bookmark
                        className={`w-5 h-5 ${job.saved ? "fill-current" : ""}`}
                      />
                    </button>
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      View Details →
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="w-4 h-4 mr-2" />
                    <span>{job.location}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <DollarSign className="w-4 h-4 mr-2" />
                    <span>{job.salary}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4 mr-2" />
                    <span>{job.type}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <Users className="w-4 h-4 mr-2" />
                    <span>{job.applicants} applicants</span>
                  </div>
                </div>

                <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                  {job.description}
                </p>

                <div className="flex justify-between items-center pt-4 border-t border-gray-100 dark:border-gray-700">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 dark:text-gray-400">
                      Posted {job.posted}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={(e) => handleApply(job.id, e)}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Quick Apply
                    </button>
                    <button
                      onClick={() => handleViewJobDetails(job.id)}
                      className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg font-medium transition-colors"
                    >
                      View Details
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center shadow-sm">
              <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No jobs found
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Try adjusting your filters to find more jobs
              </p>
            </div>
          )}
        </div>
      )}

      {/* Application Modal */}
      {selectedJob && (
        <JobApplicationModal
          job={selectedJob}
          isOpen={isApplying}
          onClose={() => setIsApplying(false)}
          onSuccess={handleApplicationSuccess}
        />
      )}
    </div>
  );
}
