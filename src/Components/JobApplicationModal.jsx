"use client";
import { useState, useEffect } from "react";
import { X, FileText, Upload, Loader2, CheckCircle } from "lucide-react";
import { toast } from "react-toastify";
import { applicationsService } from "@/api/applicationService";
import { authService } from "@/api/authService";

export default function JobApplicationModal({
  job,
  isOpen,
  onClose,
  onSuccess,
}) {
  const [loading, setLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [userProfile, setUserProfile] = useState(null);
  const [userType, setUserType] = useState(null);
  const [formData, setFormData] = useState({
    cover_letter: "",
    expected_salary: "",
    availability: "immediate",
    name: "",
    email: "",
    phone: "",
    resume: null,
    additional_notes: "",
  });
  const [errors, setErrors] = useState({});
  const [resumeFile, setResumeFile] = useState(null);

  // Fetch user profile and check user type when modal opens
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (isOpen) {
        try {
          setProfileLoading(true);

          // Get current user from auth service
          const user = authService.getUser();
          const token = authService.getToken();

          if (!user || !token) {
            toast.error("Please login to apply for jobs", {
              position: "top-center",
            });
            onClose();
            return;
          }

          // Check if user is a jobseeker
          if (user.user_type !== "jobseeker") {
            toast.error("Only job seekers can apply for jobs", {
              position: "top-center",
            });
            onClose();
            return;
          }

          setUserType(user.user_type);

          // Get profile from backend if endpoint exists
          try {
            const profile = await authService.getProfile();
            setUserProfile(profile);

            // Auto-fill form with user profile data if available
            if (profile) {
              setFormData((prev) => ({
                ...prev,
                name: profile.name || profile.full_name || user.username || "",
                email: profile.email || user.email || "",
                phone:
                  profile.phone ||
                  profile.contact_number ||
                  profile.mobile ||
                  "",
                expected_salary:
                  profile.expected_salary ||
                  profile.salary_expectation ||
                  prev.expected_salary,
              }));
            } else {
              // Use basic user info if no profile
              setFormData((prev) => ({
                ...prev,
                name: user.name || user.username || "",
                email: user.email || "",
              }));
            }
          } catch (profileError) {
            console.warn("Could not fetch detailed profile:", profileError);
            // Use basic user info
            setFormData((prev) => ({
              ...prev,
              name: user.name || user.username || "",
              email: user.email || "",
            }));
          }
        } catch (error) {
          console.error("Error in modal setup:", error);
          toast.error("Could not load your information", {
            position: "top-center",
          });
        } finally {
          setProfileLoading(false);
        }
      }
    };

    fetchUserProfile();
  }, [isOpen, onClose]);

  // Reset form when modal closes
  useEffect(() => {
    if (!isOpen) {
      setFormData({
        cover_letter: "",
        expected_salary: "",
        availability: "immediate",
        name: "",
        email: "",
        phone: "",
        resume: null,
        additional_notes: "",
      });
      setErrors({});
      setUserProfile(null);
      setUserType(null);
      setResumeFile(null);
    }
  }, [isOpen]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "image/jpeg",
      "image/png",
    ];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!validTypes.includes(file.type)) {
      toast.error("Please upload a PDF, DOC, DOCX, JPG, or PNG file", {
        position: "top-center",
      });
      return;
    }

    if (file.size > maxSize) {
      toast.error("File size must be less than 5MB", {
        position: "top-center",
      });
      return;
    }

    setResumeFile(file);
    if (errors.resume) setErrors((prev) => ({ ...prev, resume: "" }));

    toast.success("Resume selected successfully", { position: "top-center" });
  };

  const removeResume = () => {
    setResumeFile(null);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = "Name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(formData.email))
      newErrors.email = "Email is invalid";
    if (!formData.phone.trim()) newErrors.phone = "Phone is required";
    if (!formData.expected_salary.trim())
      newErrors.expected_salary = "Expected salary is required";
    if (!formData.cover_letter.trim())
      newErrors.cover_letter = "Cover letter is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      toast.error("Please fill in all required fields", {
        position: "top-center",
      });
      return;
    }

    try {
      setLoading(true);

      // Get current user
      const user = authService.getUser();
      if (!user || user.user_type !== "jobseeker") {
        toast.error("Only job seekers can apply for jobs", {
          position: "top-center",
        });
        return;
      }

      // Prepare application data according to your API requirements
      const applicationData = {
        job: job.id,
        cover_letter: formData.cover_letter,
        expected_salary: formData.expected_salary,
        availability: formData.availability,
        // Additional info as JSON string
        additional_info: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          notes: formData.additional_notes,
        }),
        // Include user information
        jobseeker: user.id || user.jobseeker_id || null,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      };

      // Handle resume file if exists
      if (resumeFile) {
        // Convert file to base64 for sending in JSON payload
        const reader = new FileReader();

        return new Promise((resolve, reject) => {
          reader.onload = async () => {
            try {
              // Add base64 resume to application data
              applicationData.resume = reader.result.split(",")[1]; // Remove data:application/pdf;base64, prefix
              applicationData.resume_filename = resumeFile.name;
              applicationData.resume_filetype = resumeFile.type;

              // Submit application with resume
              const response = await applicationsService.applyToJob(
                applicationData
              );

              // Store application in localStorage for tracking
              const myApplications = JSON.parse(
                localStorage.getItem("my_applications") || "[]"
              );
              localStorage.setItem(
                "my_applications",
                JSON.stringify([
                  {
                    id: response.id || Date.now(),
                    job_id: job.id,
                    job_title: job.title,
                    company: job.company_name || job.company,
                    applied_at: new Date().toISOString(),
                    status: "pending",
                    cover_letter: formData.cover_letter,
                    expected_salary: formData.expected_salary,
                    availability: formData.availability,
                    resume_attached: true,
                  },
                  ...myApplications,
                ])
              );

              toast.success("Application submitted successfully!", {
                position: "top-center",
                icon: <CheckCircle className="text-green-500" />,
              });

              onSuccess();
              onClose();
              resolve();
            } catch (error) {
              console.error("Application error:", error);
              handleApplicationError(error);
              reject(error);
            }
          };

          reader.onerror = () => {
            toast.error("Failed to read resume file", {
              position: "top-center",
            });
            reject(new Error("Failed to read file"));
          };

          reader.readAsDataURL(resumeFile);
        });
      } else {
        // Submit without resume
        const response = await applicationsService.applyToJob(applicationData);

        // Store application in localStorage for tracking
        const myApplications = JSON.parse(
          localStorage.getItem("my_applications") || "[]"
        );
        localStorage.setItem(
          "my_applications",
          JSON.stringify([
            {
              id: response.id || Date.now(),
              job_id: job.id,
              job_title: job.title,
              company: job.company_name || job.company,
              applied_at: new Date().toISOString(),
              status: "pending",
              cover_letter: formData.cover_letter,
              expected_salary: formData.expected_salary,
              availability: formData.availability,
              resume_attached: false,
            },
            ...myApplications,
          ])
        );

        toast.success("Application submitted successfully!", {
          position: "top-center",
          icon: <CheckCircle className="text-green-500" />,
        });

        onSuccess();
        onClose();
      }
    } catch (error) {
      handleApplicationError(error);
    } finally {
      setLoading(false);
    }
  };

  const handleApplicationError = (error) => {
    console.error("Application error:", error);

    // Handle specific error cases
    if (error.message?.includes("already applied")) {
      toast.error("You have already applied for this position", {
        position: "top-center",
      });
    } else if (error.message?.includes("not found")) {
      toast.error("Job not found or has been removed", {
        position: "top-center",
      });
    } else if (
      error.message?.includes("authentication") ||
      error.message?.includes("permission")
    ) {
      toast.error("Please login as a job seeker to apply for jobs", {
        position: "top-center",
      });
      onClose();
    } else if (error.message?.includes("detail")) {
      // Parse the error detail from backend
      const errorDetail = error.message;
      toast.error(errorDetail || "Failed to submit application", {
        position: "top-center",
      });
    } else {
      toast.error(error.message || "Failed to submit application", {
        position: "top-center",
      });
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white dark:bg-gray-800 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Apply for {job.title}
            </h2>
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              at {job.company_name || job.company}
            </p>
            {profileLoading && (
              <div className="flex items-center gap-2 mt-1">
                <Loader2 className="w-3 h-3 animate-spin text-blue-500" />
                <span className="text-xs text-gray-500">
                  Loading your profile...
                </span>
              </div>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400"
            disabled={loading}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <div className="flex-1 overflow-y-auto p-6">
          {profileLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-red-600" />
              <span className="ml-2 text-gray-600 dark:text-gray-400">
                Loading your profile...
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Profile Info Notice */}
              {userProfile && (
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <p className="text-sm text-blue-700 dark:text-blue-300">
                    <span className="font-medium">Profile detected!</span> Your
                    information has been auto-filled. You can edit if needed.
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Full Name *"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  error={errors.name}
                  disabled={loading}
                  placeholder="Enter your full name"
                />
                <InputField
                  label="Email Address *"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  error={errors.email}
                  disabled={loading}
                  placeholder="your.email@example.com"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <InputField
                  label="Phone Number *"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  error={errors.phone}
                  disabled={loading}
                  placeholder="+1 (555) 123-4567"
                />
                <InputField
                  label="Expected Salary *"
                  name="expected_salary"
                  value={formData.expected_salary}
                  onChange={handleInputChange}
                  error={errors.expected_salary}
                  disabled={loading}
                  placeholder="e.g., $60,000 - $80,000"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Availability *
                </label>
                <select
                  name="availability"
                  value={formData.availability}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent"
                  disabled={loading}
                >
                  <option value="immediate">Immediately Available</option>
                  <option value="1_week">Within 1 Week</option>
                  <option value="2_weeks">Within 2 Weeks</option>
                  <option value="1_month">Within 1 Month</option>
                  <option value="negotiable">Negotiable</option>
                </select>
              </div>

              <ResumeUpload
                file={resumeFile}
                onChange={handleFileChange}
                onRemove={removeResume}
                error={errors.resume}
                disabled={loading}
              />

              <TextAreaField
                label="Cover Letter *"
                name="cover_letter"
                value={formData.cover_letter}
                onChange={handleInputChange}
                error={errors.cover_letter}
                placeholder="Tell us why you're the perfect candidate for this position. Highlight your relevant experience and skills..."
                rows={5}
                disabled={loading}
              />

              <TextAreaField
                label="Additional Notes (Optional)"
                name="additional_notes"
                value={formData.additional_notes}
                onChange={handleInputChange}
                placeholder="Any additional information you'd like to share with the employer (portfolio links, GitHub, specific achievements, etc.)..."
                rows={3}
                disabled={loading}
              />

              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  By submitting this application, you agree to share your
                  information with {job.company_name || job.company} and
                  acknowledge that your application will be reviewed by their
                  hiring team. Your application data will be stored in our
                  system.
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  All fields marked with * are required. Your resume will be
                  encoded and sent as part of the application.
                </p>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors disabled:opacity-50"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  disabled={loading || profileLoading}
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  {loading ? "Submitting..." : "Submit Application"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ----------------- Reusable Components ----------------- */
function InputField({
  label,
  name,
  value,
  onChange,
  error,
  disabled,
  placeholder,
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={onChange}
        className={`w-full px-3 py-2 rounded-lg border ${
          error
            ? "border-red-500 dark:border-red-500"
            : "border-gray-300 dark:border-gray-600"
        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent`}
        disabled={disabled}
        placeholder={placeholder}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function TextAreaField({
  label,
  name,
  value,
  onChange,
  error,
  placeholder,
  rows,
  disabled,
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        {label}
      </label>
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className={`w-full px-3 py-2 rounded-lg border ${
          error
            ? "border-red-500 dark:border-red-500"
            : "border-gray-300 dark:border-gray-600"
        } bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-red-500 focus:border-transparent`}
        disabled={disabled}
      />
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function ResumeUpload({ file, onChange, onRemove, error, disabled }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
        Resume/CV (Optional but recommended)
      </label>

      {file ? (
        <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-3">
          <div className="flex justify-between items-center">
            <div className="flex items-center">
              <FileText className="w-5 h-5 text-gray-500 dark:text-gray-400 mr-2" />
              <div>
                <span className="text-gray-900 dark:text-white text-sm">
                  {file.name}
                </span>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  {(file.size / 1024 / 1024).toFixed(2)} MB • {file.type}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onRemove}
              className="text-gray-400 hover:text-red-600 dark:hover:text-red-400"
              disabled={disabled}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <label className="block cursor-pointer">
          <div
            className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
              error
                ? "border-red-500 dark:border-red-500 bg-red-50 dark:bg-red-900/10"
                : "border-gray-300 dark:border-gray-600 hover:border-red-500 dark:hover:border-red-500"
            }`}
          >
            <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 dark:text-gray-400 text-sm">
              Click to upload or drag and drop
            </p>
            <p className="text-gray-500 dark:text-gray-400 text-xs mt-1">
              PDF, DOC, DOCX, JPG, PNG (max 5MB)
            </p>
          </div>
          <input
            type="file"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            onChange={onChange}
            className="hidden"
            disabled={disabled}
          />
        </label>
      )}
      {error && (
        <p className="mt-1 text-sm text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
