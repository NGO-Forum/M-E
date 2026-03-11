import { useState, useEffect } from "react";
import { Settings as Bell, Shield } from "lucide-react";
import api from "../api/api";
import Swal from "sweetalert2";

export default function Settings() {

  const [settings, setSettings] = useState({
    email_notifications: true,
    submission_reminders: true,
    password_expiry: "180",
    session_timeout: "30",
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  /* ================= LOAD SETTINGS ================= */

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      setError(null);

      const res = await api.get("/settings");

      let data = res.data;

      // If backend returns array instead of object
      if (Array.isArray(data)) {
        data = data[0] ?? null;
      }

      if (!data) {
        throw new Error("Settings data not found");
      }

      setSettings({
        email_notifications: !!data.email_notifications,
        submission_reminders: !!data.submission_reminders,
        password_expiry: String(data.password_expiry ?? "180"),
        session_timeout: String(data.session_timeout ?? "30"),
      });

    } catch (err) {
      console.error("Failed to load settings:", err);
      setError("Failed to load settings from server.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= HANDLE CHANGE ================= */

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSelect = (key, value) => {
    setSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  /* ================= SAVE ================= */

  const handleSave = async () => {
    try {
      setSaving(true);
      setError(null);

      await api.post("/settings", {
        email_notifications: settings.email_notifications,
        submission_reminders: settings.submission_reminders,
        password_expiry: Number(settings.password_expiry),
        session_timeout: Number(settings.session_timeout),
      });

      Swal.fire({
        icon: "success",
        title: "Saved!",
        text: "Settings saved successfully.",
        confirmButtonColor: "#16a34a",
        timer: 2000,
        showConfirmButton: false,
      });

    } catch (err) {
      console.error("Save error:", err);
      Swal.fire({
        icon: "error",
        title: "Save Failed",
        text: "Failed to save settings.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSaving(false);
    }
  };

  /* ================= RENDER ================= */

  if (loading) {
    return (
      <div className="text-center py-20 text-gray-500">
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-4">

      {/* Error */}
      {error && (
        <div className="bg-red-100 text-red-700 p-4 rounded-lg border border-red-300">
          {error}
        </div>
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow border">
        <h2 className="text-3xl font-bold text-green-700">
          Settings
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Configure organization and system preferences
        </p>
      </div>

      {/* Notifications */}
      <Section
        title="Notifications"
        icon={Bell}
        description="System alerts and reminders"
      >
        <Toggle
          label="Email Notifications"
          description="Receive email updates for reports"
          checked={settings.email_notifications}
          onChange={() => handleToggle("email_notifications")}
        />

        <Toggle
          label="Submission Reminders"
          description="Notify users before report submission"
          checked={settings.submission_reminders}
          onChange={() => handleToggle("submission_reminders")}
        />
      </Section>

      {/* Security */}
      <Section
        title="Security & Access"
        icon={Shield}
        description="Control system access and security rules"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">

          <Select
            label="Password Expiry"
            value={settings.password_expiry}
            onChange={(e) =>
              handleSelect("password_expiry", e.target.value)
            }
          >
            <option value="0">Never</option>
            <option value="90">90 days</option>
            <option value="180">180 days</option>
          </Select>

          <Select
            label="Session Timeout"
            value={settings.session_timeout}
            onChange={(e) =>
              handleSelect("session_timeout", e.target.value)
            }
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="60">60 minutes</option>
          </Select>

        </div>
      </Section>

      {/* Save */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          disabled={saving}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 shadow disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

    </div>
  );
}

/* ================= COMPONENTS ================= */

function Section({ title, description, icon: Icon, children }) {
  return (
    <div className="bg-white rounded-2xl shadow-sm border">
      <div className="px-6 py-4 border-b flex items-center gap-4">
        <div className="p-3 bg-green-50 text-green-600 rounded-xl">
          <Icon size={20} />
        </div>
        <div>
          <h3 className="font-semibold text-lg text-gray-800">
            {title}
          </h3>
          <p className="text-sm text-gray-500">
            {description}
          </p>
        </div>
      </div>

      <div className="p-6 space-y-5">
        {children}
      </div>
    </div>
  );
}

function Select({ label, value, onChange, children }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={onChange}
        className="w-full border rounded-lg px-3 py-2 bg-white
                   focus:ring-2 focus:ring-green-500 focus:border-green-500"
      >
        {children}
      </select>
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between p-4 rounded-xl border">
      <div>
        <p className="font-medium text-gray-800">
          {label}
        </p>
        <p className="text-sm text-gray-500">
          {description}
        </p>
      </div>

      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-200 rounded-full peer-checked:bg-green-600
                        after:content-[''] after:absolute after:top-0.5 after:left-[2px]
                        after:bg-white after:rounded-full after:h-5 after:w-5
                        after:transition-all peer-checked:after:translate-x-full">
        </div>
      </label>
    </div>
  );
}
