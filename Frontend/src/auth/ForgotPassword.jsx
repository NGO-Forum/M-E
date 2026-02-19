import { useState } from "react";
import api from "../api/api";

export default function ForgotPassword({ goLogin }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    try {
      const res = await api.post("/forgot-password", { email });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Error sending email");
    }
  };

  return (
    <div className="min-h-screen bg-green-600 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-xl p-8 shadow-lg">
        <div className="text-center mb-6">
          <img src="/logo.jpg" className="mx-auto h-32 mb-4" />
          <h2 className="text-green-700 text-xl font-bold">
            Forgot Your Password?
          </h2>
          <p className="text-gray-600 text-sm mt-2">
            Enter your registered email and we’ll send you a reset link.
          </p>
        </div>

        {message && <p className="text-green-600 mb-3">{message}</p>}
        {error && <p className="text-red-500 mb-3">{error}</p>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Email Address</label>
            <input
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:ring-2 focus:ring-green-500"
              placeholder="example@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <button className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700">
            Send Password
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
