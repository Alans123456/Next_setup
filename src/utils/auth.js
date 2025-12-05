export const getAuthUser = () => {
  if (typeof window === "undefined") return null;
  try {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user) : null;
  } catch (error) {
    console.error("Error parsing auth user:", error);
    return null;
  }
};

export const getAuthToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token") || localStorage.getItem("auth_token");
};

export const isAuthenticated = () => {
  return !!getAuthUser() && !!getAuthToken();
};

export const isJobseeker = () => {
  const user = getAuthUser();
  return user?.user_type === "jobseeker" || user?.role === "jobseeker";
};

export const isCompany = () => {
  const user = getAuthUser();
  return user?.user_type === "company" || user?.role === "company";
};

export const logout = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("token");
  localStorage.removeItem("auth_token");
};
