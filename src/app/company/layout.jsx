// app/company/layout.jsx
"use client";
import { useState, useRef, useEffect } from "react";
import {
  Building,
  User,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X as XIcon,
  Bell,
  Briefcase,
  Search,
  ChevronDown,
  Users, // Added for Jobseekers icon if needed
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authService } from "@/api/authService";
import { toast } from "react-toastify";

import { AuthGuard } from "@/components/AuthGuard";

export default function CompanyLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [user, setUser] = useState(null);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  // Load user on client-side only
  useEffect(() => {
    // Get user from cookies
    const userData = authService.getUser();
    if (userData) {
      setUser(userData);
    } else {
      // If no user in cookies, try to fetch from API
      authService
        .getCurrentUser()
        .then((fetchedUser) => {
          setUser(fetchedUser);
        })
        .catch((error) => {
          console.error("Failed to fetch user:", error);
          // If fetch fails, redirect to login
          router.push("/login");
        });
    }
  }, []);

  // Updated navigation items with new Jobseekers link
  const navigationItems = [
    {
      id: "dashboard",
      label: "Dashboard",
      href: "/company/dashboard",
    },
    {
      id: "jobs",
      label: "Jobs",
      href: "/company/jobs",
    },
    {
      id: "applications",
      label: "Applications",
      href: "/company/applications",
    },
  ];

  const profileDropdownItems = [
    {
      id: "profile",
      icon: User,
      label: "Company Profile",
      href: "/company/profile",
    },
    {
      id: "settings",
      icon: Settings,
      label: "Settings",
      href: "/company/settings",
    },
  ];

  const isActive = (href) => pathname === href;

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setProfileDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
    try {
      await authService.logout();
      setUser(null);
      setProfileDropdownOpen(false);

      toast.success("Logged out successfully", { position: "top-center" });
      router.push("/login");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout", { position: "top-center" });
    }
  };

  // If user is not loaded yet, show minimal layout
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              <div className="flex items-center">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                      Rojgari
                    </h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Employer
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>
        <main className="py-6 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    );
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-gradient-to-br from-red-50 via-orange-50 to-white dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
        {/* Top Navigation Bar */}
        <nav className="sticky top-0 z-40 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-700 shadow-sm">
          <div className="px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
              {/* Logo and Home Link */}
              <div className="flex items-center">
                <Link
                  href="/company/dashboard"
                  className="flex items-center space-x-3 group"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Building className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                      Rojgari
                    </h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Employer
                    </p>
                  </div>
                </Link>
              </div>

              {/* Desktop Navigation */}
              <div className="hidden md:flex items-center space-x-1">
                {navigationItems.map((item) => (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={`relative flex items-center px-4 py-2 rounded-lg transition-all group ${
                      isActive(item.href)
                        ? "bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-750"
                    }`}
                  >
                    <span className="font-medium">{item.label}</span>
                    <span className="absolute bottom-0 left-1/2 transform -translate-x-1/2 w-0 h-0.5 bg-red-500 group-hover:w-3/4 transition-all duration-300"></span>
                  </Link>
                ))}
              </div>

              {/* Right side: Notifications and Profile */}
              <div className="flex items-center space-x-4">
                <button className="relative p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors">
                  <Bell className="w-5 h-5" />
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                {/* User Profile Dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                    className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-750 transition-colors"
                  >
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-100 to-orange-100 dark:from-gray-700 dark:to-gray-600 flex items-center justify-center overflow-hidden ring-2 ring-white dark:ring-gray-800">
                        <Building className="w-5 h-5 text-red-600 dark:text-red-400" />
                      </div>
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                    </div>
                    <div className="hidden lg:block text-left">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                          {user?.company_name || "Company"}
                        </h3>
                        <ChevronDown
                          className={`w-4 h-4 ml-1 text-gray-500 dark:text-gray-400 transition-transform ${
                            profileDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Employer Account
                      </p>
                    </div>
                  </button>

                  {/* Profile Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg py-2 z-50">
                      {/* User Info */}
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          {user?.company_name || "Company"}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          {user?.email || "employer@company.com"}
                        </p>
                      </div>

                      {/* Dropdown Items */}
                      {profileDropdownItems.map((item) => {
                        const Icon = item.icon;
                        return (
                          <Link
                            key={item.id}
                            href={item.href}
                            onClick={() => setProfileDropdownOpen(false)}
                            className="w-full flex items-center justify-between px-4 py-3 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
                          >
                            <div className="flex items-center">
                              <Icon className="w-4 h-4 mr-3" />
                              <span>{item.label}</span>
                            </div>
                          </Link>
                        );
                      })}

                      {/* Divider */}
                      <div className="border-t border-gray-100 dark:border-gray-700 my-2"></div>

                      {/* Logout */}
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        <span>Log Out</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Mobile menu button */}
                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
                >
                  {mobileMenuOpen ? (
                    <XIcon className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                  ) : (
                    <Menu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Navigation Menu */}
            {mobileMenuOpen && (
              <div className="md:hidden border-t border-gray-200 dark:border-gray-700 py-4">
                <div className="space-y-1">
                  {navigationItems.map((item) => (
                    <Link
                      key={item.id}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`block px-4 py-3 rounded-lg font-medium transition-colors ${
                        isActive(item.href)
                          ? "bg-gradient-to-r from-red-500 to-orange-500 text-white"
                          : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-750"
                      }`}
                    >
                      {item.label}
                    </Link>
                  ))}

                  {/* Mobile Profile Options */}
                  <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                    {profileDropdownItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.id}
                          href={item.href}
                          onClick={() => setMobileMenuOpen(false)}
                          className="block px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-750 rounded-lg"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <Icon className="w-4 h-4 mr-3" />
                              <span>{item.label}</span>
                            </div>
                          </div>
                        </Link>
                      );
                    })}

                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mt-2"
                    >
                      <div className="flex items-center">
                        <LogOut className="w-4 h-4 mr-3" />
                        <span>Log Out</span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Main Content */}
        <main className="py-6 px-4 sm:px-6 lg:px-8">
          {/* Page Header - Updated for new page */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {pathname === "/company/dashboard" && "Dashboard"}
              {pathname === "/company/jobs" && "Job Postings"}
              {pathname === "/company/applications" && "Applications"}
              {pathname === "/company/jobseekers" && "Browse Jobseekers"}
              {pathname === "/company/profile" && "Company Profile"}
              {pathname === "/company/settings" && "Settings"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {pathname === "/company/dashboard" &&
                "Welcome to your employer dashboard"}
              {pathname === "/company/jobs" &&
                "Manage and monitor your job postings"}
              {pathname === "/company/applications" &&
                "Review and manage applicants"}
              {pathname === "/company/jobseekers" &&
                "Browse and connect with potential candidates"}
              {pathname === "/company/profile" &&
                "Update your company information"}
              {pathname === "/company/settings" &&
                "Customize your account settings"}
            </p>
          </div>

          {/* Page Content */}
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </AuthGuard>
  );
}
