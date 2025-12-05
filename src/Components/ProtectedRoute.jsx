"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { getAuthUser, getAuthToken } from "@/utils/auth";

export default function ProtectedRoute({ children, requiredRole = null }) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = null;

  useEffect(() => {
    const user = getAuthUser();
    const token = getAuthToken();

    if (!user || !token) {
      router.push("/login");
      return;
    }

    if (requiredRole && user.user_type !== requiredRole && user.role !== requiredRole) {
      router.push("/");
      return;
    }

    setIsAuthorized(true);
  }, [router, requiredRole]);

  if (isAuthorized === null) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return isAuthorized ? children : null;
}
