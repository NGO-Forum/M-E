import { useState } from "react";
import api from "../api/api";

export default function Login({ goForgot }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const res = await api.post("/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.location.reload();
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="min-h-screen bg-green-600 flex items-center justify-center">
      <div className="bg-white w-full max-w-md rounded-xl p-8 shadow-lg">
        {/* Logo */}
        <div className="text-center mb-6">
          <img src="/logo.jpg" alt="NGOF" className="mx-auto h-32 mb-4" />
          <p className="text-gray-600 mt-2">Please login to your account</p>
        </div>

        {error && <p className="text-red-500 text-sm mb-3">{error}</p>}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Password</label>
            <input
              type="password"
              className="w-full mt-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="flex justify-between items-center text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" /> 
              Remember me
            </label>

            <button
              type="button"
              onClick={goForgot}
              className="text-green-600 hover:underline"
            >
              Forgot password?
            </button>
          </div>

          <button className="w-full bg-green-600 text-white py-2 rounded-lg font-semibold hover:bg-green-700 transition">
            Login
          </button>
        </form>
      </div>
    </div>
  );
}
