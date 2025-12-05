"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  DollarSign,
  Clock,
  Building,
  Star,
  Loader2,
  Briefcase,
} from "lucide-react";
import { jobService } from "@/api/jobService";

export default function SimilarJobs({
  currentJobId,
  jobs = [],
  loading = false,
}) {
  const router = useRouter();
  const [similarJobs, setSimilarJobs] = useState(jobs);
  const [isLoading, setIsLoading] = useState(loading);

  // If jobs are not provided, fetch them
  useEffect(() => {
    if (!jobs.length && currentJobId) {
      fetchSimilarJobs();
    }
  }, [currentJobId, jobs.length]);

  const fetchSimilarJobs = async () => {
    try {
      setIsLoading(true);
      const data = await jobService.getSimilarJobs(currentJobId, 4);
      setSimilarJobs(data);
    } catch (error) {
      console.error("Error fetching similar jobs:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      const now = new Date();
      const diffTime = Math.abs(now - date);
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 0) return "Today";
      if (diffDays === 1) return "Yesterday";
      if (diffDays < 7) return `${diffDays} days ago`;
      if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
      return `${Math.floor(diffDays / 30)} months ago`;
    } catch (e) {
      return dateString;
    }
  };

  const formatSalary = (salary) => {
    if (!salary) return "Not specified";
    if (typeof salary === "string") return salary;
    if (salary.min && salary.max) {
      return `$${salary.min.toLocaleString()} - $${salary.max.toLocaleString()}`;
    }
    if (salary.amount) {
      return `$${salary.amount.toLocaleString()}`;
    }
    return "Not specified";
  };

  const handleJobClick = (jobId) => {
    router.push(`/jobseeker/${jobId}`);
  };

  if (isLoading) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
          Similar Jobs
        </h2>
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-8 h-8 text-red-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (!similarJobs.length) {
    return null;
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
      <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
        Similar Jobs You Might Like
      </h2>

      <div className="space-y-4">
        {similarJobs.map((job) => (
          <div
            key={job.id}
            onClick={() => handleJobClick(job.id)}
            className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-red-300 dark:hover:border-red-700 cursor-pointer transition-colors group"
          >
            <div className="flex justify-between items-start">
              <div className="flex-1">
                <h3 className="font-bold text-gray-900 dark:text-white group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
                  {job.title}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Building className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-gray-600 dark:text-gray-400 text-sm">
                    {job.company || job.company_name}
                  </span>
                  {job.company_rating && (
                    <div className="flex items-center">
                      <Star className="w-3 h-3 text-yellow-500 fill-current mr-1" />
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {job.company_rating}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {job.featured && (
                <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold rounded">
                  FEATURED
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <MapPin className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="text-sm truncate">
                  {job.location || "Remote"}
                </span>
              </div>

              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <DollarSign className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="text-sm">{formatSalary(job.salary)}</span>
              </div>

              <div className="flex items-center text-gray-600 dark:text-gray-400">
                <Briefcase className="w-4 h-4 mr-2 flex-shrink-0" />
                <span className="text-sm">
                  {job.job_type || job.type || "Full-time"}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-center mt-4">
              <div className="flex items-center text-gray-500 dark:text-gray-400 text-sm">
                <Clock className="w-4 h-4 mr-1" />
                {formatDate(job.posted_date || job.created_at)}
              </div>

              {job.applicants_count > 0 && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {job.applicants_count} applicants
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => router.push("/find-jobs")}
        className="w-full mt-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors font-medium"
      >
        View More Jobs
      </button>
    </div>
  );
}
