import { useState, useEffect, useRef } from "react";
import { MoreVertical, Pencil, Trash2, Eye } from "lucide-react";

export default function ImpactTable({
  data = [],
  currentUser,
  onEdit,
  onDelete,
  onView
}) {

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-md border mt-6">

      <table className="w-full text-sm">

        {/* HEADER */}
        <thead className="bg-gradient-to-r from-green-600 to-green-500">
          <tr className="text-white">
            <th className="px-6 py-4 text-left font-semibold tracking-wide">Program</th>
            <th className="px-6 py-4 text-left font-semibold tracking-wide">Project Code</th>
            <th className="px-6 py-4 text-left font-semibold tracking-wide">Project Title</th>
            <th className="px-6 py-4 text-left font-semibold tracking-wide">Report Date</th>
            <th className="px-6 py-4 text-center font-semibold tracking-wide">Action</th>
          </tr>
        </thead>

        {/* BODY */}
        <tbody className="divide-y divide-gray-100">

          {data.length === 0 && (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center">
                <div className="flex flex-col items-center space-y-2 text-gray-400">
                  <p className="text-lg font-medium">No impact reports found</p>
                  <p className="text-sm">Create a new report to get started.</p>
                </div>
              </td>
            </tr>
          )}

          {data.map((r, index) => (
            <tr
              key={r.id}
              className={`
                transition-all duration-200
                hover:bg-green-50
                ${index % 2 === 0 ? "bg-white" : "bg-gray-50/40"}
              `}
            >

              <td className="px-6 py-2 font-medium text-gray-800">
                {r.program?.name || "-"}
              </td>

              <td className="px-6 py-2 text-gray-700">
                {r.project?.project_code || "-"}
              </td>

              <td className="px-6 py-2 text-gray-700">
                {r.project?.project_name || "-"}
              </td>

              <td className="px-6 py-2 text-gray-500">
                {formatDate(r.report_date)}
              </td>

              <td className="px-6 py-2 text-center">
                <ActionMenu
                  report={r}
                  currentUser={currentUser}
                  onEdit={onEdit}
                  onDelete={onDelete}
                  onView={onView}
                />
              </td>

            </tr>
          ))}

        </tbody>
      </table>
    </div>
  );
}


/* ======================================
   ACTION MENU - Premium Version
====================================== */

function ActionMenu({ report, currentUser, onEdit, onDelete, onView }) {

  const [open, setOpen] = useState(false);
  const dropdownRef = useRef(null);

  const isAdmin = currentUser?.role === "admin";
  const isOwner = currentUser?.id === report.user_id;

  /* Close when clicking outside */
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={dropdownRef} className="relative inline-block text-left">

      {/* Trigger */}
      <button
        onClick={() => setOpen(!open)}
        className="
          p-2 rounded-full
          hover:bg-gray-200
          transition
        "
      >
        <MoreVertical size={18} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="
          absolute right-0 -mt-4 w-12
          bg-white border rounded-xl shadow-lg
          z-50 
          animate-fadeIn
        ">

          {/* VIEW */}
          <button
            onClick={() => {
              onView(report);
              setOpen(false);
            }}
            className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-blue-50 transition"
          >
            <Eye size={18} />
          </button>

          {/* EDIT */}
          {(isAdmin || isOwner) && (
            <button
              onClick={() => {
                onEdit(report);
                setOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-green-600 hover:bg-green-50 transition"
            >
              <Pencil size={18} />
            </button>
          )}

          {/* DELETE */}
          {(isAdmin || isOwner) && (
            <button
              onClick={() => {
                if (window.confirm("Delete this report?")) {
                  onDelete(report.id);
                }
                setOpen(false);
              }}
              className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition"
            >
              <Trash2 size={18} />
            </button>
          )}

        </div>
      )}
    </div>
  );
}
