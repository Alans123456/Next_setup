import Cookies from "js-cookie";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const profileService = {
  /** 🔹 Get Company Profile */
  async getCompanyProfile() {
    try {
      const res = await fetch(`${API_BASE_URL}api/accounts/company-profile/`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${Cookies.get("accessToken")}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.detail || "Failed to fetch company profile");
      }

      return data;
    } catch (error) {
      console.error("Company Profile Error:", error);
      throw error;
    }
  },

  /** 🔹 Get Jobseeker Profile */
  async getJobseekerProfile() {
    try {
      const res = await fetch(
        `${API_BASE_URL}api/accounts/jobseeker-profile/`,
        {
          method: "GET",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${Cookies.get("accessToken")}`,
          },
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.detail || "Failed to fetch jobseeker profile");
      }

      return data;
    } catch (error) {
      console.error("Jobseeker Profile Error:", error);
      throw error;
    }
  },

  /** 🔹 Get General Profile */
  async getProfile() {
    try {
      const res = await fetch(`${API_BASE_URL}api/accounts/profile/`, {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${Cookies.get("accessToken")}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.detail || "Failed to fetch profile");
      }

      return data;
    } catch (error) {
      console.error("Profile Error:", error);
      throw error;
    }
  },
};
