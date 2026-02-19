import { useState, useEffect } from "react";
import {
  Mail,
  Briefcase,
  Eye,
  Edit,
  Trash2,
  Search,
  MoreVertical,
  Users as UsersIcon
} from "lucide-react";
import Swal from "sweetalert2";
import api from "../api/api";
import UserForm from "../components/users/UserForm";
import UserView from "../components/users/UserView";

export default function Users() {

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [openForm, setOpenForm] = useState(false);
  const [openView, setOpenView] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const [page, setPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);

  /* ================= FETCH ================= */

  const fetchUsers = async (pageNumber = 1) => {
    try {
      const res = await api.get(`/users?page=${pageNumber}`);
      setUsers(res.data.data || []);
      setPage(res.data.current_page);
      setLastPage(res.data.last_page);

    } catch {
      setUsers([]);
    }
  };

  useEffect(() => {
    fetchUsers(page);
  }, [page]);

  /* ================= DELETE ================= */

  const deleteUser = async (id) => {
    const result = await Swal.fire({
      title: "Delete user?",
      text: "This action cannot be undone",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/users/${id}`);
      Swal.fire("Deleted!", "User removed", "success");
      fetchUsers(page);
    } catch {
      Swal.fire("Error", "No permission", "error");
    }
  };

  /* ================= FILTER (CLIENT SIDE) ================= */

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
  );

  /* ================= UI ================= */

  return (
    <div>

      {/* HEADER */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <UsersIcon className="text-green-600" size={36} />
          <div>
            <h2 className="text-3xl font-bold text-green-600">
              Users Management
            </h2>
            <p className="text-gray-500">
              Manage system users
            </p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-2.5 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user..."
              className="pl-9 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none"
            />
          </div>

          <button
            onClick={() => {
              setSelectedUser(null);
              setOpenForm(true);
            }}
            className="bg-green-600 text-white px-4 py-2 rounded-lg flex gap-2 hover:bg-green-700"
          >
            + Add
          </button>
        </div>
      </div>

      {/* TABLE CARD */}
      <div className="bg-white rounded-2xl shadow border">

        <table className="w-full text-sm">

          <thead className="bg-green-600 text-white sticky top-0">
            <tr>
              <th className="px-5 py-4 text-left">Username</th>
              <th className="px-5 py-4 text-left">Role</th>
              <th className="px-5 py-4 text-left">Program</th>
              <th className="px-5 py-4 text-left">Position</th>
              <th className="px-5 py-4 text-right">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y">

            {filtered.map((u) => (
              <tr
                key={u.id}
                className="hover:bg-green-50 transition"
              >

                {/* USER */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-4">

                    <div className="w-11 h-11 rounded-full bg-green-100 flex items-center justify-center">
                      {u.image ? (
                        <img
                          src={`http://localhost:8000/storage/${u.image}`}
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <span className="font-semibold text-green-700">
                          {u.name[0]}
                        </span>
                      )}
                    </div>

                    <div>
                      <p className="font-semibold">{u.name}</p>
                      <p className="text-gray-500 flex gap-1 items-center">
                        <Mail size={14} />
                        <span className="mb-1">{u.email}</span>
                      </p>
                    </div>

                  </div>
                </td>

                {/* ROLE */}
                <td className="px-5 py-4">
                  <RoleBadge role={u.role} />
                </td>

                {/* PROGRAM */}
                <td className="px-5 py-4">
                  <span className="px-3 py-1 rounded-full bg-green-100 text-green-700 text-xs">
                    {u.program}
                  </span>
                </td>

                {/* POSITION */}
                <td className="px-5 py-4">
                  <span className="flex gap-2 items-center text-gray-600">
                    <Briefcase size={14} /> {u.position}
                  </span>
                </td>

                {/* ACTIONS */}
                <td className="text-right relative px-5 overflow-visible">

                  <button
                    onClick={() =>
                      setOpenMenuId(openMenuId === u.id ? null : u.id)
                    }
                    className="p-2 rounded-full hover:bg-gray-100"
                  >
                    <MoreVertical />
                  </button>

                  {openMenuId === u.id && (
                    <div className="absolute right-8 -mt-2 bg-white border rounded-lg shadow-lg w-12 z-50">

                      <MenuItem
                        icon={<Eye size={20} />}
                        color="text-blue-600"
                        onClick={() => {
                          setSelectedUser(u);
                          setOpenView(true);
                          setOpenMenuId(null);
                        }}
                      />

                      <MenuItem
                        icon={<Edit size={20} />}
                        color="text-green-600"
                        onClick={() => {
                          setSelectedUser(u);
                          setOpenForm(true);
                          setOpenMenuId(null);
                        }}
                      />

                      <MenuItem
                        icon={<Trash2 size={20} />}
                        color="text-red-600"
                        onClick={() => {
                          deleteUser(u.id);
                          setOpenMenuId(null);
                        }}
                      />

                    </div>
                  )}

                </td>

              </tr>
            ))}

          </tbody>
        </table>
        {/* PAGINATION */}
        {lastPage > 1 && (
          <div className="flex justify-center gap-2 py-4">

            <button
              onClick={() => setPage(p => Math.max(p - 1, 1))}
              disabled={page === 1}
              className="px-3 py-1 border rounded disabled:opacity-40"
            >
              Prev
            </button>

            {[...Array(lastPage)].map((_, i) => (
              <button
                key={i}
                onClick={() => setPage(i + 1)}
                className={`px-3 py-1 rounded
                  ${page === i + 1
                    ? "bg-green-600 text-white"
                    : "border hover:bg-gray-100"}`}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() => setPage(p => Math.min(p + 1, lastPage))}
              disabled={page === lastPage}
              className="px-3 py-1 border rounded disabled:opacity-40"
            >
              Next
            </button>

          </div>
        )}

        {filtered.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            <UsersIcon size={48} className="mx-auto mb-3 opacity-50" />
            No users found
          </div>
        )}

      </div>

      {/* MODALS */}
      {openForm && (
        <UserForm
          user={selectedUser}
          onClose={() => {
            setOpenForm(false);
            fetchUsers();
          }}
        />
      )}

      {openView && (
        <UserView
          user={selectedUser}
          onClose={() => setOpenView(false)}
        />
      )}

    </div>
  );
}

/* ================= SMALL COMPONENTS ================= */

function RoleBadge({ role }) {
  let color = "bg-gray-100 text-gray-700";

  if (role === "admin") color = "bg-red-100 text-red-700";
  if (role === "manager") color = "bg-blue-100 text-blue-700";
  if (role === "employee") color = "bg-green-100 text-green-700";

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${color}`}>
      {role}
    </span>
  );
}

function MenuItem({ icon, label, color, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`w-full px-4 py-2 text-sm flex gap-2 ${color} hover:bg-gray-100`}
    >
      {icon} {label}
    </button>
  );
}
