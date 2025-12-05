// src/api/authService.js
import Cookies from "js-cookie";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000";

export const authService = {
  // -----------------------------
  // Check if user is authenticated
  // -----------------------------
  isAuthenticated() {
    const token = Cookies.get("accessToken");
    return !!token;
  },

  // -----------------------------
  // Get user data from cookies
  // -----------------------------
  getUser() {
    try {
      const userStr = Cookies.get("user");
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Error parsing user data:", error);
      return null;
    }
  },

  // -----------------------------
  // Get token from cookies
  // -----------------------------
  getToken() {
    return Cookies.get("accessToken");
  },

  // -----------------------------
  // Set user data in cookies
  // -----------------------------
  setUser(userData) {
    Cookies.set("user", JSON.stringify(userData), { expires: 1 });
  },

  // -----------------------------
  // Set access token in cookies
  // -----------------------------
  setToken(token) {
    Cookies.set("accessToken", token, { expires: 1 });
  },

  // -----------------------------
  // Clear auth data
  // -----------------------------
  clearAuth() {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("user");
  },

  // -----------------------------
  // Unified function to parse API responses
  // -----------------------------
  async parseResponse(response) {
    let data;
    try {
      data = await response.json();
    } catch {
      throw new Error(response.statusText || "Request failed");
    }

    if (!response.ok) {
      if (data.detail) throw new Error(data.detail);
      if (data.message) throw new Error(data.message);
      if (typeof data === "object") {
        const messages = Object.values(data).flat().join(" ");
        throw new Error(messages || "Request failed");
      }
      throw new Error("Request failed");
    }
    return data;
  },

  // -----------------------------
  // Register user
  // -----------------------------
  async register(userData) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accounts/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData),
      });

      const data = await this.parseResponse(response);

      if (data.access) this.setToken(data.access);
      if (data.user) this.setUser(data.user);

      return data;
    } catch (error) {
      console.error("Register Error:", error);
      throw error;
    }
  },

  // -----------------------------
  // Login user
  // -----------------------------
  async login(credentials) {
    try {
      const response = await fetch(`${API_BASE_URL}/api/accounts/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
      });

      const data = await this.parseResponse(response);

      if (data.access) this.setToken(data.access);
      if (data.refresh)
        Cookies.set("refreshToken", data.refresh, { expires: 7 });
      if (data.user) this.setUser(data.user);

      return data;
    } catch (error) {
      console.error("Login Error:", error);
      throw error;
    }
  },

  // -----------------------------
  // Logout user
  // -----------------------------
  async logout() {
    try {
      const token = this.getToken();
      if (token) {
        await fetch(`${API_BASE_URL}/api/accounts/logout/`, {
          method: "POST",
          headers: { Authorization: `Bearer ${token}` },
        });
      }
    } catch (error) {
      console.error("Logout API Error:", error);
    } finally {
      this.clearAuth();
    }
  },

  // -----------------------------
  // Get current logged-in user from backend
  // -----------------------------
  async getCurrentUser() {
    try {
      const token = this.getToken();
      if (!token) return null;

      const response = await fetch(`${API_BASE_URL}/api/accounts/profile/`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });

      return await this.parseResponse(response);
    } catch (error) {
      console.error("Get Current User Error:", error);
      this.clearAuth();
      return null;
    }
  },

  // -----------------------------
  // Alias: getProfile() for backward compatibility
  // -----------------------------
  getProfile: async function () {
    return await this.getCurrentUser();
  },

  // -----------------------------
  // Retry fetching current user with refresh token
  // -----------------------------
  async getCurrentUserWithRetry() {
    const user = await this.getCurrentUser();
    if (!user && this.isAuthenticated()) {
      const refreshToken = Cookies.get("refreshToken");
      if (refreshToken) {
        try {
          const refreshed = await this.refreshToken(refreshToken);
          if (refreshed) return await this.getCurrentUser();
        } catch {
          this.clearAuth();
        }
      }
    }
    return user;
  },

  // -----------------------------
  // Refresh JWT token
  // -----------------------------
  async refreshToken(refreshToken) {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/accounts/token/refresh/`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refresh: refreshToken }),
        }
      );

      const data = await this.parseResponse(response);
      if (data.access) this.setToken(data.access);
      return !!data.access;
    } catch (error) {
      console.error("Refresh Token Error:", error);
      throw error;
    }
  },

  // -----------------------------
  // Check user type
  // -----------------------------
  isJobSeeker() {
    const user = this.getUser();
    return user?.user_type === "jobseeker";
  },

  isCompany() {
    const user = this.getUser();
    return user?.user_type === "company";
  },

  // -----------------------------
  // Debug auth info
  // -----------------------------
  debugAuth() {
    console.log("=== AUTH DEBUG ===");
    console.log("Token exists:", !!this.getToken());
    console.log("User exists:", !!this.getUser());
    console.log("User data:", this.getUser());
    console.log("Is authenticated:", this.isAuthenticated());
    console.log("===================");
  },
};
