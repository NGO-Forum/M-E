import { useState } from "react";
import { MoreVertical, Pencil, Trash2, Eye } from "lucide-react";

export default function ProgressTable({
  reports,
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
    <div className="bg-white rounded-xl shadow-md border mt-6">
      <table className="w-full text-sm">

        {/* HEADER */}
        <thead className="bg-gradient-to-r from-green-600 to-green-500">
          <tr className="text-white">
            <th className="px-6 py-4 text-left">Activity / Event</th>
            <th className="px-6 py-4 text-left">Donor / Organizer</th>
            <th className="px-6 py-4 text-left">Program</th>
            <th className="px-6 py-4 text-left">Report Date</th>
            <th className="px-6 py-4 text-left">Status</th>
            <th className="px-6 py-4 text-center">Action</th>
          </tr>
        </thead>

        {/* BODY */}
        <tbody className="divide-y">
          {reports.length === 0 && (
            <tr>
              <td
                colSpan={6}
                className="px-6 py-8 text-center text-gray-400"
              >
                No progress reports found
              </td>
            </tr>
          )}

          {reports.map((r, index) => (
            <tr
              key={r.id}
              className={`transition hover:bg-green-50 ${
                index % 2 === 0 ? "bg-white" : "bg-gray-50"
              }`}
            >
              {/* ACTIVITY */}
              <td className="px-6 py-2 font-medium text-gray-800 max-w-xs truncate">
                {r.activity?.activity_code || r.event_name || "-"}
              </td>

              {/* DONOR */}
              <td className="px-6 py-2">
                {r.donors?.length
                  ? r.donors.map(d => d.donor_code).join(", ")
                  : r.organizer || "-"
                }
              </td>

              {/* PROGRAM */}
              <td className="px-6 py-2">
                {r.program || "-"}
              </td>

              {/* DATE */}
              <td className="px-6 py-2 text-gray-600">
                {formatDate(r.report_date)}
              </td>

              {/* STATUS */}
              <td className="px-6 py-2">
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium
                    ${
                      r.status === "Completed"
                        ? "bg-green-100 text-green-700"
                        : r.status === "Delayed"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }
                  `}
                >
                  {r.status}
                </span>
              </td>

              {/* ACTION */}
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

/* =========================
   ACTION MENU
========================= */

function ActionMenu({ report, currentUser, onEdit, onDelete, onView }) {
  const [open, setOpen] = useState(false);
  const isAdmin = currentUser?.role === "admin";
  const isOwner = currentUser?.id === report.user_id;

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpen(!open)}
        className="p-2 rounded-full hover:bg-gray-200"
      >
        <MoreVertical size={18} />
      </button>

      {open && (
        <div className="absolute right-0 -mt-3 w-12 bg-white border rounded-lg shadow-lg z-50">
          <button
            onClick={() => {
              onView(report);
              setOpen(false);
            }}
            className="w-full flex justify-center px-3 py-2 text-blue-600 hover:bg-blue-50"
          >
            <Eye size={18} />
          </button>

          {(isAdmin || isOwner) && (
            <button
              onClick={() => {
                onEdit(report);
                setOpen(false);
              }}
              className="w-full flex justify-center px-3 py-2 text-green-600 hover:bg-green-50"
            >
              <Pencil size={18} />
            </button>
          )}

          {(isAdmin || isOwner) && (
            <button
              onClick={() => {
                onDelete(report.id);
                setOpen(false);
              }}
              className="w-full flex justify-center px-3 py-2 text-red-600 hover:bg-red-50"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
