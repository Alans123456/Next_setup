"use client";
import { useState } from "react";
import {
  Settings,
  Bell,
  Lock,
  Eye,
  Shield,
  Database,
  LogOut,
  ChevronRight,
} from "lucide-react";

export default function SettingsPage() {
  const [settings, setSettings] = useState({
    emailNotifications: true,
    jobAlerts: true,
    messageNotifications: true,
    applicationUpdates: true,
    weeklyDigest: false,
    profileVisibility: "public",
    dataCollection: true,
  });

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelectChange = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Settings
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Manage your account preferences
        </p>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Bell className="w-6 h-6 text-red-600 dark:text-red-400" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Notifications
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                Email Notifications
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Receive email updates about your applications
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={() => handleToggle("emailNotifications")}
              className="w-5 h-5 rounded border-gray-300 text-red-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                Job Alerts
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Get notified about new job opportunities
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.jobAlerts}
              onChange={() => handleToggle("jobAlerts")}
              className="w-5 h-5 rounded border-gray-300 text-red-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                Message Notifications
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Receive alerts when recruiters message you
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.messageNotifications}
              onChange={() => handleToggle("messageNotifications")}
              className="w-5 h-5 rounded border-gray-300 text-red-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                Application Updates
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Get updates on your application status
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.applicationUpdates}
              onChange={() => handleToggle("applicationUpdates")}
              className="w-5 h-5 rounded border-gray-300 text-red-600"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                Weekly Digest
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Receive a weekly summary of job opportunities
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.weeklyDigest}
              onChange={() => handleToggle("weeklyDigest")}
              className="w-5 h-5 rounded border-gray-300 text-red-600"
            />
          </div>
        </div>
      </div>

      {/* Privacy */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Eye className="w-6 h-6 text-red-600 dark:text-red-400" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Privacy
          </h2>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-gray-900 dark:text-white mb-3">
              Profile Visibility
            </h3>
            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="public"
                  checked={settings.profileVisibility === "public"}
                  onChange={(e) =>
                    handleSelectChange("profileVisibility", e.target.value)
                  }
                  className="w-4 h-4 text-red-600"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    Public
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Your profile is visible to all recruiters
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="private"
                  checked={settings.profileVisibility === "private"}
                  onChange={(e) =>
                    handleSelectChange("profileVisibility", e.target.value)
                  }
                  className="w-4 h-4 text-red-600"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    Private
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Only visible when you apply to jobs
                  </p>
                </div>
              </label>

              <label className="flex items-center gap-3 p-3 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer">
                <input
                  type="radio"
                  name="visibility"
                  value="hidden"
                  checked={settings.profileVisibility === "hidden"}
                  onChange={(e) =>
                    handleSelectChange("profileVisibility", e.target.value)
                  }
                  className="w-4 h-4 text-red-600"
                />
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">
                    Hidden
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Nobody can see your profile
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Security */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-red-600 dark:text-red-400" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Security
          </h2>
        </div>

        <div className="space-y-3">
          <button className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
              <Lock className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <div className="text-left">
                <p className="font-medium text-gray-900 dark:text-white">
                  Change Password
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Update your password regularly for security
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-gray-600 dark:text-gray-400" />
              <div className="text-left">
                <p className="font-medium text-gray-900 dark:text-white">
                  Two-Factor Authentication
                </p>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  Enable 2FA for added security
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </div>

      {/* Data */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <Database className="w-6 h-6 text-red-600 dark:text-red-400" />
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">
            Data
          </h2>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 rounded-lg">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">
                Data Collection
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Allow us to use your data for personalization
              </p>
            </div>
            <input
              type="checkbox"
              checked={settings.dataCollection}
              onChange={() => handleToggle("dataCollection")}
              className="w-5 h-5 rounded border-gray-300 text-red-600"
            />
          </div>

          <button className="w-full flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-750 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-left">
            <div>
              <p className="font-medium text-gray-900 dark:text-white">
                Download Your Data
              </p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Get a copy of your personal data
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-gray-400 flex-shrink-0" />
          </button>

          <button className="w-full flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 rounded-lg transition-colors text-left">
            <div>
              <p className="font-medium text-red-600 dark:text-red-400">
                Delete Account
              </p>
              <p className="text-sm text-red-600/70 dark:text-red-400/70">
                Permanently delete your account and data
              </p>
            </div>
            <ChevronRight className="w-5 h-5 text-red-400 flex-shrink-0" />
          </button>
        </div>
      </div>

      {/* Logout */}
      <button className="w-full flex items-center justify-center gap-2 py-3 bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-white rounded-lg font-bold transition-colors">
        <LogOut className="w-5 h-5" />
        Logout
      </button>
    </div>
  );
}
