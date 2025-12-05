"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CompanyPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/company/dashboard");
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-center">
        <div className="w-12 h-12 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-gray-600">Redirecting...</p>
      </div>
    </div>
  );
}
