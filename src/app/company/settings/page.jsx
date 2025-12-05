"use client";
import { useState } from "react";
import { Bell, Lock, Eye, Mail, Shield, Save } from "lucide-react";
import { useRouter } from "next/navigation";
import { logout } from "@/utils/auth";

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    applicationAlerts: true,
    weeklyReports: false,
    jobExpireNotifications: true,
    privacyLevel: "private",
    twoFactorAuth: false,
    profileVisibility: "public",
  });

  const [isSaved, setIsSaved] = useState(false);

  const handleToggle = (field) => {
    setSettings({ ...settings, [field]: !settings[field] });
    setIsSaved(false);
  };

  const handleSelectChange = (field, value) => {
    setSettings({ ...settings, [field]: value });
    setIsSaved(false);
  };

  const handleSave = () => {
    alert("Settings saved successfully!");
    setIsSaved(true);
  };

  const handleLogout = () => {
    if (confirm("Are you sure you want to log out?")) {
      logout();
      router.push("/login");
    }
  };

  const handleDeleteAccount = () => {
    if (confirm("Are you sure you want to delete your account? This action cannot be undone.")) {
      alert("Account deletion initiated. You will receive a confirmation email.");
      logout();
      router.push("/login");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Main Settings */}
      <div className="lg:col-span-2 space-y-6">
        {/* Notifications */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <Bell className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Notifications
            </h2>
          </div>

          <div className="space-y-4">
            {/* Email Notifications */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Email Notifications
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Receive email updates about your account
                </p>
              </div>
              <button
                onClick={() => handleToggle("emailNotifications")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.emailNotifications ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform bg-white rounded-full transition ${
                    settings.emailNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Application Alerts */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Application Alerts
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get notified when applicants apply for jobs
                </p>
              </div>
              <button
                onClick={() => handleToggle("applicationAlerts")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.applicationAlerts ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform bg-white rounded-full transition ${
                    settings.applicationAlerts ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Weekly Reports */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Weekly Reports
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Receive weekly summary reports
                </p>
              </div>
              <button
                onClick={() => handleToggle("weeklyReports")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.weeklyReports ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform bg-white rounded-full transition ${
                    settings.weeklyReports ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>

            {/* Job Expiry Notifications */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Job Expiry Notifications
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Get reminded when job postings are about to expire
                </p>
              </div>
              <button
                onClick={() => handleToggle("jobExpireNotifications")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.jobExpireNotifications ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform bg-white rounded-full transition ${
                    settings.jobExpireNotifications ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Privacy & Security */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 rounded-lg bg-purple-50 dark:bg-purple-900/20">
              <Shield className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              Privacy & Security
            </h2>
          </div>

          <div className="space-y-4">
            {/* Privacy Level */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Profile Visibility
              </label>
              <select
                value={settings.profileVisibility}
                onChange={(e) => handleSelectChange("profileVisibility", e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="public">Public</option>
                <option value="private">Private</option>
                <option value="restricted">Restricted</option>
              </select>
            </div>

            {/* Two Factor Auth */}
            <div className="flex items-center justify-between p-4 rounded-lg border border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-white">
                  Two-Factor Authentication
                </h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Add an extra layer of security to your account
                </p>
              </div>
              <button
                onClick={() => handleToggle("twoFactorAuth")}
                className={`relative inline-flex h-6 w-11 items-center rounded-full ${
                  settings.twoFactorAuth ? "bg-green-500" : "bg-gray-300"
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform bg-white rounded-full transition ${
                    settings.twoFactorAuth ? "translate-x-6" : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <button
          onClick={handleSave}
          className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg flex items-center justify-center gap-2"
        >
          <Save className="w-5 h-5" />
          Save Settings
        </button>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Account Status */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Account Status</h3>
          <div className="space-y-2">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Account Status</p>
              <p className="font-medium text-green-600 dark:text-green-400">Active</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Member Since</p>
              <p className="font-medium text-gray-900 dark:text-white">January 2024</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Plan</p>
              <p className="font-medium text-gray-900 dark:text-white">Professional</p>
            </div>
          </div>
        </div>

        {/* Session Management */}
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
          <h3 className="font-bold text-gray-900 dark:text-white mb-4">Session</h3>
          <button
            onClick={handleLogout}
            className="w-full py-2 px-4 bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 font-medium transition-colors"
          >
            Log Out
          </button>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-3 text-center">
            You will be logged out of all devices
          </p>
        </div>

        {/* Danger Zone */}
        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800 p-6">
          <h3 className="font-bold text-red-900 dark:text-red-300 mb-4">Danger Zone</h3>
          <button
            onClick={handleDeleteAccount}
            className="w-full py-2 px-4 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
          >
            Delete Account
          </button>
          <p className="text-xs text-red-700 dark:text-red-400 mt-3">
            This action is permanent and cannot be undone
          </p>
        </div>
      </div>
    </div>
  );
}
