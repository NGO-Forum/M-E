import { useState, useEffect } from "react";
import Swal from "sweetalert2";
import api from "../../api/api";
import { Camera, RefreshCw } from "lucide-react";

export default function UserForm({ user, onClose }) {

  const authUser = JSON.parse(localStorage.getItem("user"));

  const [form, setForm] = useState({
    name: "",
    email: "",
    role: "",
    program: "",
    position: "",
  });

  const [password, setPassword] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);


  /* ================= LOAD EDIT DATA ================= */

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name,
        email: user.email,
        role: user.role,
        program: user.program,
        position: user.position,
      });

      if (user.image) {
        setPreview(`http://localhost:8000/storage/${user.image}`);
      }
    }
  }, [user]);


  useEffect(() => {
    if (authUser?.role === "manager") {
      setForm(prev => ({
        ...prev,
        role: "employee",
        program: authUser.program
      }));
    }
  }, [authUser]);

  /* ================= HELPERS ================= */

  const change = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const generatePassword = () => {
    const pass = Math.random().toString(36).slice(-10) + "A!";
    setPassword(pass);
  };

  /* ================= SUBMIT ================= */

  const submit = async () => {

    if (authUser?.role === "manager") {
      form.role = "employee";
      form.program = authUser.program;
    }
    
    if (!form.name || !form.email || !form.position) {
      Swal.fire("Missing fields", "Please complete all fields", "warning");
      return;
    }

    if (!user && password.length < 12) {
      Swal.fire("Password too short", "Minimum 12 characters", "error");
      return;
    }

    try {
      setLoading(true);

      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));

      if (image) fd.append("image", image);

      if (user) {
        await api.post(`/users/${user.id}?_method=PUT`, fd);
        Swal.fire("Updated", "User updated successfully", "success");
      } else {
        fd.append("password", password);
        await api.post("/users", fd);
        Swal.fire("Created", "User created successfully", "success");
      }

      onClose();

    } catch (err) {
      Swal.fire(
        "Error",
        JSON.stringify(err.response?.data?.errors || {}),
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= UI ================= */

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-xl overflow-hidden">

        {/* HEADER */}
        <div className="px-6 py-4 border-b flex justify-between">
          <div>
            <h2 className="text-xl font-semibold text-green-700">
              {user ? "Edit User" : "Create User"}
            </h2>
            <p className="text-sm text-gray-500">
              Account information
            </p>
          </div>
          <button onClick={onClose}>✕</button>
        </div>

        {/* BODY */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">

          {/* AVATAR */}
          <div className="flex flex-col items-center gap-4">

            <div className="relative">
              <div className="w-32 h-32 rounded-full bg-gray-100 overflow-hidden flex items-center justify-center">
                {preview ? (
                  <img src={preview} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-4xl font-bold text-green-600">
                    {form.name?.[0] || "U"}
                  </span>
                )}
              </div>

              <label className="absolute bottom-1 right-1 bg-green-600 p-2 rounded-full cursor-pointer">
                <Camera size={16} className="text-white" />
                <input
                  hidden
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    setImage(e.target.files[0]);
                    setPreview(URL.createObjectURL(e.target.files[0]));
                  }}
                />
              </label>
            </div>

            <p className="text-sm text-gray-500">Profile Photo</p>

          </div>

          {/* FORM */}
          <div className="md:col-span-2 grid grid-cols-2 gap-5">

            <Field label="Full Name">
              <input name="name" value={form.name} onChange={change} className="input" />
            </Field>

            <Field label="Email">
              <input name="email" value={form.email} onChange={change} className="input" />
            </Field>

            <Field label="Position">
              <input name="position" value={form.position} onChange={change} className="input" />
            </Field>

            {authUser?.role === "admin" && (
              <Field label="Role">
                <select name="role" value={form.role} onChange={change} className="input">
                  <option value="admin">Admin</option>
                  <option value="manager">Manager</option>
                  <option value="employee">Employee</option>
                </select>
              </Field>
            )}


            {authUser?.role === "admin" && (
              <Field label="Program">
                <select name="program" value={form.program} onChange={change} className="input">
                  <option value="">Select Program</option>
                  <option value="PALI">PALI</option>
                  <option value="SACHAS">SACHAS</option>
                  <option value="RITI">RITI</option>
                  <option value="MACOR">MACOR</option>
                </select>
              </Field>
            )}

            {/* PASSWORD (CREATE ONLY) */}
            {!user && (
              <Field label="Password">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input flex-1"
                  />
                  <button
                    type="button"
                    onClick={generatePassword}
                    className="px-3 rounded text-white bg-blue-400 hover:bg-blue-500"
                  >
                    <RefreshCw size={16} />
                  </button>
                </div>
              </Field>
            )}

          </div>

        </div>

        {/* FOOTER */}
        <div className="px-6 py-4 border-t flex justify-end gap-3">

          <button onClick={onClose} className="px-5 py-2 border bg-orange-400 text-white rounded-lg hover:bg-orange-500">
            Cancel
          </button>

          <button
            onClick={submit}
            disabled={loading}
            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-60"
          >
            {loading ? "Saving..." : "Save"}
          </button>

        </div>

      </div>
    </div>
  );
}

/* SMALL */

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm text-gray-600 font-medium">
        {label}
      </label>
      {children}
    </div>
  );
}
