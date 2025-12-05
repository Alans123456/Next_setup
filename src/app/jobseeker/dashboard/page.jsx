"use client";
import { useState } from "react";
import {
  Briefcase,
  Bookmark,
  Eye,
  Award,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const [profileData] = useState({
    name: "John Doe",
  });

  const [applications] = useState([
    {
      id: 1,
      jobTitle: "Senior React Developer",
      company: "TechCorp Inc.",
      appliedDate: "2024-01-15",
      status: "Under Review",
      statusColor:
        "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
      interviewDate: "2024-01-20",
    },
    {
      id: 2,
      jobTitle: "Frontend Engineer",
      company: "DesignStudio",
      appliedDate: "2024-01-10",
      status: "Shortlisted",
      statusColor:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400",
      interviewDate: null,
    },
  ]);

  const [savedJobs] = useState([
    {
      id: 2,
      title: "Frontend Engineer",
      company: "DesignStudio",
    },
  ]);

  const [jobs] = useState([
    {
      id: 1,
      title: "Senior React Developer",
      company: "TechCorp Inc.",
      location: "San Francisco, CA",
      salary: "$120,000 - $150,000",
      type: "Full-time",
      posted: "2 days ago",
      description:
        "We're looking for an experienced React developer to join our team building innovative web applications.",
      saved: false,
    },
    {
      id: 2,
      title: "Frontend Engineer",
      company: "DesignStudio",
      location: "Remote",
      salary: "$100,000 - $130,000",
      type: "Full-time",
      posted: "1 week ago",
      description:
        "Join our design-focused engineering team to create beautiful user interfaces.",
      saved: true,
    },
  ]);

  return (
    <div className="space-y-6">
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-red-500 to-orange-500 rounded-2xl p-8 text-white shadow-lg">
        <h1 className="text-3xl font-bold mb-2">
          Welcome back, {profileData.name}!
        </h1>
        <p className="text-lg opacity-90">
          You have {applications.length} active applications and{" "}
          {savedJobs.length} saved jobs
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center mr-4">
              <Briefcase className="w-6 h-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Applied Jobs
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {applications.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center mr-4">
              <Bookmark className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Saved Jobs
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {savedJobs.length}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mr-4">
              <Eye className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Profile Views
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                156
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center">
            <div className="w-12 h-12 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center mr-4">
              <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-gray-600 dark:text-gray-400 text-sm">
                Interviews
              </p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                2
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Applications */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Recent Applications
            </h2>
            <Link
              href="/jobseeker/applications"
              className="text-sm font-medium text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 flex items-center gap-1"
            >
              View All <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {applications.slice(0, 3).map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between p-4 rounded-lg bg-gray-50 dark:bg-gray-750 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center">
                  <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center mr-3">
                    <Briefcase className="w-5 h-5 text-red-600 dark:text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900 dark:text-white">
                      {app.jobTitle}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {app.company}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-medium ${app.statusColor}`}
                  >
                    {app.status}
                  </span>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    {app.appliedDate}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recommended Jobs */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Recommended For You
          </h2>
          <div className="space-y-4">
            {jobs.slice(0, 2).map((job) => (
              <div
                key={job.id}
                className="p-4 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-red-300 dark:hover:border-red-700 transition-colors"
              >
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">
                      {job.title}
                    </h3>
                    <p className="text-red-600 dark:text-red-400 font-medium">
                      {job.company}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {job.location}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {job.salary}
                  </span>
                  <span className="text-sm text-gray-600 dark:text-gray-400">
                    {job.type}
                  </span>
                </div>
                <Link
                  href="/jobseeker/find-jobs"
                  className="w-full py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors text-center block"
                >
                  View Jobs
                </Link>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
