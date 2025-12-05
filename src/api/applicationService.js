import Cookies from "js-cookie";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const applicationsService = {
  /** 🔹 List all job applications (Company) */
  async getApplications() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs/applications/`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${Cookies.get("accessToken")}`,
        },
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.detail || "Failed to fetch applications");

      return data;
    } catch (error) {
      console.error("Get Applications Error:", error);
      throw error;
    }
  },

  /** 🔹 Apply to a job */
  async applyToJob(applicationData) {
    try {
      console.log("Submitting application data:", applicationData);

      const res = await fetch(`${API_BASE_URL}/api/jobs/apply/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${Cookies.get("accessToken")}`,
        },
        body: JSON.stringify(applicationData),
      });

      const data = await res.json();

      if (!res.ok) {
        console.error("API Error Response:", data);
        throw new Error(
          data?.detail || data?.message || "Failed to apply to job"
        );
      }

      console.log("Application successful:", data);
      return data;
    } catch (error) {
      console.error("Apply Job Error:", error);
      throw error;
    }
  },

  /** 🔹 Upload resume file (separate endpoint if available) */
  async uploadResume(formData) {
    try {
      const res = await fetch(`${API_BASE_URL}/api/upload-resume/`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${Cookies.get("accessToken")}`,
        },
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data?.detail || "Failed to upload resume");

      return data;
    } catch (error) {
      console.error("Upload Resume Error:", error);
      throw error;
    }
  },

  /** 🔹 Update application status (PUT) */
  async updateApplicationStatus(id, statusData) {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/jobs/applications/${id}/update/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Cookies.get("accessToken")}`,
          },
          body: JSON.stringify(statusData),
        }
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.detail || "Failed to update application status");

      return data;
    } catch (error) {
      console.error("Update Application Status Error:", error);
      throw error;
    }
  },

  /** 🔹 Partial update of application status (PATCH) */
  async patchApplicationStatus(id, statusData) {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/jobs/applications/${id}/update/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${Cookies.get("accessToken")}`,
          },
          body: JSON.stringify(statusData),
        }
      );

      const data = await res.json();
      if (!res.ok)
        throw new Error(
          data?.detail || "Failed to partially update application status"
        );

      return data;
    } catch (error) {
      console.error("Patch Application Status Error:", error);
      throw error;
    }
  },

  /** 🔹 List my applications (Job Seeker) */
  async getMyApplications() {
    try {
      const res = await fetch(`${API_BASE_URL}/api/jobs/my-applications/`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${Cookies.get("accessToken")}`,
        },
      });

      const data = await res.json();
      if (!res.ok)
        throw new Error(data?.detail || "Failed to fetch your applications");

      return data;
    } catch (error) {
      console.error("Get My Applications Error:", error);
      throw error;
    }
  },

  /** 🔹 Check if already applied to a job */
  async checkIfApplied(jobId) {
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/jobs/check-applied/${jobId}/`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${Cookies.get("accessToken")}`,
          },
        }
      );

      const data = await res.json();
      if (!res.ok) return false; // If error, assume not applied

      return data.applied || false;
    } catch (error) {
      console.error("Check Applied Error:", error);
      return false;
    }
  },
};
