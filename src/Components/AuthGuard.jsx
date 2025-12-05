// components/AuthGuard.jsx
"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/api/authService";

export function AuthGuard({ children, allowedUserTypes = [] }) {
  const router = useRouter();

  useEffect(() => {
    const checkAuth = () => {
      // Check if user is authenticated
      const isAuthenticated = authService.isAuthenticated();
      const user = authService.getUser();

      console.log("AuthGuard - Checking authentication:");
      console.log("Is authenticated:", isAuthenticated);
      console.log("User:", user);
      console.log("Allowed user types:", allowedUserTypes);

      if (!isAuthenticated || !user) {
        console.log("Not authenticated, redirecting to login");
        router.push("/login");
        return;
      }

      // Check user type if restrictions are specified
      if (
        allowedUserTypes.length > 0 &&
        !allowedUserTypes.includes(user.user_type)
      ) {
        console.log(`User type ${user.user_type} not allowed, redirecting`);

        // Redirect based on user type
        if (user.user_type === "company") {
          router.push("/company/dashboard");
        } else if (user.user_type === "jobseeker") {
          router.push("/jobseeker");
        } else {
          router.push("/dashboard");
        }
        return;
      }
    };

    checkAuth();
  }, [router, allowedUserTypes]);

  return <>{children}</>;
}
