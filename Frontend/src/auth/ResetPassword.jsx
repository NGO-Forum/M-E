import { useState } from "react";
import api from "../api/api";

export default function ResetPassword({ goLogin }) {
  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");
  const email = params.get("email");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  // 🚨 GUARD: invalid or direct access
  if (!token || !email) {
    return (
      <div className="min-h-screen bg-green-600 flex items-center justify-center">
        <div className="bg-white p-8 rounded-xl text-center max-w-md">
          <h2 className="text-red-600 text-xl font-bold mb-2">
            Invalid Reset Link
          </h2>
          <p className="text-gray-600 mb-4">
            This password reset link is invalid or expired.
            Please request a new one.
          </p>
          <button
            onClick={goLogin}
            className="text-green-600 underline font-semibold"
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const res = await api.post("/reset-password", {
        token,
        email,
        password,
        password_confirmation: confirm,
      });

      setMessage(res.data.message);

      // Redirect to login after success
      setTimeout(() => goLogin(), 2000);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Reset failed. Please request a new link."
      );
    }
  };


  return (
    <div className="min-h-screen bg-green-600 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-xl p-8 shadow-lg">
        <div className="text-center mb-6">
          <img src="/logo.jpg" className="mx-auto h-32 mb-4" />
          <h2 className="text-green-700 text-xl font-bold">Reset Password</h2>
          <p className="text-gray-600 text-sm mt-2">
            Please enter a new password for your account.
          </p>
        </div>

        {message && <p className="text-green-600 mb-3">{message}</p>}
        {error && <p className="text-red-500 mb-3">{error}</p>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Email Address</label>
            <input
              value={email}
              disabled
              className="w-full mt-1 px-4 py-2 border rounded-lg bg-gray-100"
            />
          </div>

          <div>
            <label className="text-sm font-medium">New Password</label>
            <input
              type="password"
              className="w-full mt-1 px-4 py-2 border rounded-lg"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Confirm Password</label>
            <input
              type="password"
              className="w-full mt-1 px-4 py-2 border rounded-lg"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
          </div>

          <button className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700">
            Reset Password
          </button>
        </form>

        <button
          onClick={goLogin}
          className="mt-6 text-green-600 text-sm hover:underline block mx-auto"
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}
