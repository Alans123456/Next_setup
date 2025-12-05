import { authService } from "./authService";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

/* -------------------------------------------------------
    HELPER: Format Date Fields to "YYYY-MM-DD"
--------------------------------------------------------- */
function formatJobDates(jobData) {
  const dateFields = ["posted_date", "deadline", "start_date", "end_date"];
  const formattedData = { ...jobData };

  dateFields.forEach((field) => {
    if (formattedData[field]) {
      const date = new Date(formattedData[field]);
      if (!isNaN(date)) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        formattedData[field] = `${year}-${month}-${day}`;
      }
    }
  });

  return formattedData;
}

/* -------------------------------------------------------
    UNIVERSAL AUTH REQUEST (WITH AUTO TOKEN REFRESH)
--------------------------------------------------------- */
async function authenticatedFetch(url, options = {}, retry = true) {
  try {
    let accessToken = authService.getToken();

    const headers = {
      Accept: "application/json",
      ...options.headers,
    };

    if (options.body && typeof options.body === "string") {
      headers["Content-Type"] = "application/json";
    }

    if (accessToken) {
      headers.Authorization = `Bearer ${accessToken}`;
    }

    let response = await fetch(url, { ...options, headers });

    if (response.status === 401 && retry) {
      console.warn("Access token expired. Refreshing...");

      const refreshed = await authService.refreshToken();
      if (!refreshed) {
        authService.clearAuth();
        throw new Error("Session expired. Please login again.");
      }

      accessToken = authService.getToken();
      headers.Authorization = `Bearer ${accessToken}`;
      response = await fetch(url, { ...options, headers });
    }

    if (!response.ok) {
      const errorText = await response.text();
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { detail: errorText || "Something went wrong." };
      }
      throw new Error(
        errorData.detail || `Request failed with status ${response.status}`
      );
    }

    if (response.status === 204) return { success: true };

    try {
      return await response.json();
    } catch {
      return { success: true };
    }
  } catch (error) {
    console.error("Authenticated Fetch Error:", error);
    throw error;
  }
}

/* -------------------------------------------------------
    JOB SERVICE
--------------------------------------------------------- */
export const jobService = {
  /* -----------------------------------
      Get all public jobs (any company) - NO AUTH
  ------------------------------------- */
  async getAllJobs(params = {}) {
    const url = `${API_BASE_URL}/api/jobs/`;
    try {
      const queryString = new URLSearchParams(params).toString();
      const fullUrl = queryString ? `${url}?${queryString}` : url;

      const res = await fetch(fullUrl, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Failed to fetch jobs: ${res.status}`);
      const data = await res.json();
      return data.results || data || [];
    } catch (error) {
      console.error("Error fetching jobs:", error);
      throw error;
    }
  },

  /* -----------------------------------
      Get company-specific jobs (AUTH)
  ------------------------------------- */
  async getCompanyJobs() {
    const url = `${API_BASE_URL}/api/jobs/company/`;
    try {
      return await authenticatedFetch(url, { method: "GET" });
    } catch (error) {
      console.error("Error fetching company jobs:", error);
      throw error;
    }
  },

  /* -----------------------------------
      Get job by ID (AUTH optional)
      - public view uses authenticatedFetch to handle 401s
  ------------------------------------- */
  async getJobById(id) {
    const url = `${API_BASE_URL}/api/jobs/${id}/`;
    try {
      return await authenticatedFetch(url, { method: "GET" });
    } catch (error) {
      console.error(`Error fetching job ${id}:`, error);
      throw error;
    }
  },

  /* -----------------------------------
      Get company job by ID (AUTH required)
  ------------------------------------- */
  async getCompanyJobById(id) {
    const url = `${API_BASE_URL}/api/jobs/company/${id}/`;
    try {
      return await authenticatedFetch(url, { method: "GET" });
    } catch (error) {
      console.error(`Error fetching company job ${id}:`, error);
      throw error;
    }
  },

  /* -----------------------------------
      Get job applications (company dashboard)
  ------------------------------------- */
  async getJobApplications(jobId) {
    const url = `${API_BASE_URL}/api/jobs/company/${jobId}/applications/`;
    try {
      return await authenticatedFetch(url, { method: "GET" });
    } catch (error) {
      console.error(`Error fetching applications for job ${jobId}:`, error);
      throw error;
    }
  },

  /* -----------------------------------
      Create job (company only)
  ------------------------------------- */
  async createJob(jobData) {
    const url = `${API_BASE_URL}/api/jobs/company/create/`;
    const formattedData = formatJobDates(jobData);
    try {
      return await authenticatedFetch(url, {
        method: "POST",
        body: JSON.stringify(formattedData),
      });
    } catch (error) {
      console.error("Error creating job:", error);
      throw error;
    }
  },

  /* -----------------------------------
      Update a job (company only)
  ------------------------------------- */
  async updateJob(id, jobData) {
    const url = `${API_BASE_URL}/api/jobs/company/${id}/update/`;
    const formattedData = formatJobDates(jobData);
    try {
      return await authenticatedFetch(url, {
        method: "PUT",
        body: JSON.stringify(formattedData),
      });
    } catch (error) {
      console.error(`Error updating job ${id}:`, error);
      throw error;
    }
  },

  async patchJob(id, jobData) {
    const url = `${API_BASE_URL}/api/jobs/company/${id}/update/`;
    const formattedData = formatJobDates(jobData);
    try {
      return await authenticatedFetch(url, {
        method: "PATCH",
        body: JSON.stringify(formattedData),
      });
    } catch (error) {
      console.error(`Error patching job ${id}:`, error);
      throw error;
    }
  },

  async deleteJob(id) {
    const url = `${API_BASE_URL}/api/jobs/company/${id}/delete/`;
    try {
      return await authenticatedFetch(url, { method: "DELETE" });
    } catch (error) {
      console.error(`Error deleting job ${id}:`, error);
      throw error;
    }
  },

  /* -----------------------------------
      Search jobs (public)
  ------------------------------------- */
  async searchJobs(filters = {}) {
    const url = `${API_BASE_URL}/api/jobs/search/`;
    try {
      const queryString = new URLSearchParams(filters).toString();
      const fullUrl = `${url}?${queryString}`;
      const res = await fetch(fullUrl, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok) throw new Error(`Failed to search jobs: ${res.status}`);
      const data = await res.json();
      return data.results || data || [];
    } catch (error) {
      console.error("Error searching jobs:", error);
      throw error;
    }
  },

  /* -----------------------------------
      Get similar jobs (public)
  ------------------------------------- */
  async getSimilarJobs(jobId, limit = 4) {
    const url = `${API_BASE_URL}/api/jobs/${jobId}/similar/`;
    try {
      const res = await fetch(`${url}?limit=${limit}`, {
        headers: { Accept: "application/json" },
      });
      if (!res.ok)
        throw new Error(`Failed to fetch similar jobs: ${res.status}`);
      const data = await res.json();
      return data.results || data || [];
    } catch (error) {
      console.error(`Error fetching similar jobs for ${jobId}:`, error);
      throw error;
    }
  },

  /* -----------------------------------
      Save / Unsave jobs (AUTH)
  ------------------------------------- */
  async toggleSaveJob(jobId, save = true) {
    const url = `${API_BASE_URL}/api/jobs/${jobId}/save/`;
    try {
      return await authenticatedFetch(url, {
        method: save ? "POST" : "DELETE",
      });
    } catch (error) {
      console.error(
        `Error ${save ? "saving" : "unsaving"} job ${jobId}:`,
        error
      );
      throw error;
    }
  },

  async getSavedJobs() {
    const url = `${API_BASE_URL}/api/jobs/saved/`;
    try {
      return await authenticatedFetch(url, { method: "GET" });
    } catch (error) {
      console.error("Error fetching saved jobs:", error);
      throw error;
    }
  },

  async checkJobSaved(jobId) {
    const url = `${API_BASE_URL}/api/jobs/${jobId}/saved/`;
    try {
      const result = await authenticatedFetch(url, { method: "GET" });
      return result.saved || false;
    } catch (error) {
      console.error(`Error checking if job ${jobId} is saved:`, error);
      return false;
    }
  },
};
