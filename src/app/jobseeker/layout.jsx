"use client";
import { useState, useRef, useEffect } from "react";
import {
  Briefcase,
  User,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X as XIcon,
  Bookmark,
  Bell,
  Home,
  Search,
  ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AuthGuard } from "@/components/AuthGuard";

export default function JobSeekerLayout({ children }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();

  const navigationItems = [
    // {
    //   id: "dashboard",
    //   label: "Dashboard",
    //   href: "/jobseeker/dashboard",
    // },
    {
      id: "applications",
      label: "Applications",
      href: "/jobseeker/applications",
    },
    {
      id: "saved",
      label: "Saved Jobs",
      href: "/jobseeker/saved-jobs",
    },
  ];

  const profileDropdownItems = [
    {
      id: "profile",
      icon: User,
      label: "My Profile",
      href: "/jobseeker/profile",
    },
    // {
    //   id: "messages",
    //   icon: MessageSquare,
    //   label: "Messages",
    //   href: "/jobseeker/messages",
    //   badge: 3,
    // },
    // {
    //   id: "settings",
    //   icon: Settings,
    //   label: "Settings",
    //   href: "/jobseeker/settings",
    // },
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
                  href="/jobseeker"
                  className="flex items-center space-x-3 group"
                >
                  <div className="w-10 h-10 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Briefcase className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                      Rojgari
                    </h1>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Job Portal
                    </p>
                  </div>
                </Link>
              </div>

              {/* Search Bar */}
              <div className="hidden lg:flex flex-1 max-w-xl mx-8">
                <div className="relative w-full">
                  <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search jobs, companies, or keywords..."
                    className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                  />
                  <button className="absolute right-3 top-1/2 transform -translate-y-1/2 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-lg transition-colors">
                    Search
                  </button>
                </div>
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
                    {/* Hover underline effect */}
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
                        <User className="w-5 h-5 text-red-600 dark:text-red-400" />
                      </div>
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white dark:border-gray-800"></div>
                    </div>
                    <div className="hidden lg:block text-left">
                      <div className="flex items-center">
                        <h3 className="text-sm font-medium text-gray-900 dark:text-white">
                          John Doe
                        </h3>
                        <ChevronDown
                          className={`w-4 h-4 ml-1 text-gray-500 dark:text-gray-400 transition-transform ${
                            profileDropdownOpen ? "rotate-180" : ""
                          }`}
                        />
                      </div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Frontend Developer
                      </p>
                    </div>
                  </button>

                  {/* Profile Dropdown Menu */}
                  {profileDropdownOpen && (
                    <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-lg py-2 z-50">
                      {/* User Info */}
                      <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-700">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                          John Doe
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                          john.doe@example.com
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
                            {item.badge && (
                              <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-medium rounded-full">
                                {item.badge}
                              </span>
                            )}
                          </Link>
                        );
                      })}

                      {/* Divider */}
                      <div className="border-t border-gray-100 dark:border-gray-700 my-2"></div>

                      {/* Logout */}
                      <button className="w-full flex items-center px-4 py-3 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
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

            {/* Mobile Search Bar */}
            <div
              className={`${
                mobileMenuOpen ? "block" : "hidden"
              } lg:hidden mt-4 mb-2`}
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search jobs, companies, or keywords..."
                  className="w-full pl-12 pr-4 py-3 bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-red-500 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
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
                            {item.badge && (
                              <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-medium rounded-full">
                                {item.badge}
                              </span>
                            )}
                          </div>
                        </Link>
                      );
                    })}

                    <button className="w-full text-left px-4 py-3 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg mt-2">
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
          {/* Page Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {pathname === "/jobseeker/dashboard" && "Dashboard"}
              {pathname === "/jobseeker/applications" && "My Applications"}
              {pathname === "/jobseeker/saved-jobs" && "Saved Jobs"}
              {pathname === "/jobseeker/profile" && "My Profile"}
              {pathname === "/jobseeker/messages" && "Messages"}
              {pathname === "/jobseeker/settings" && "Settings"}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {pathname === "/jobseeker/dashboard" &&
                "Welcome to your job search dashboard"}
              {pathname === "/jobseeker/applications" &&
                "Track and manage your applications"}
              {pathname === "/jobseeker/saved-jobs" &&
                "Your bookmarked job opportunities"}
              {pathname === "/jobseeker/profile" &&
                "Manage your professional profile"}
              {pathname === "/jobseeker/messages" &&
                "Communicate with employers"}
              {pathname === "/jobseeker/settings" &&
                "Customize your preferences"}
            </p>
          </div>

          {/* Page Content */}
          <div className="max-w-7xl mx-auto">{children}</div>
        </main>
      </div>
    </AuthGuard>
  );
}
