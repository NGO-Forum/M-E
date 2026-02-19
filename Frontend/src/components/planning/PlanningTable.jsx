import { useState } from "react";
import { MoreVertical, Pencil, Trash2, Eye } from "lucide-react";

export default function PlanningTable({ activities, currentUser, onEdit, onDelete, onView }) {

    const formatDate = (date) => {
        if (!date) return "";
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
                        <th className="px-6 py-4 text-left">Activity</th>
                        <th className="px-6 py-4 text-left">Donor</th>
                        <th className="px-6 py-4 text-left">Project Code</th>
                        <th className="px-6 py-4 text-left">Start Date</th>
                        <th className="px-6 py-4 text-left">End Date</th>
                        <th className="px-6 py-4 text-left">Program</th>
                        <th className="px-6 py-4 text-center">Action</th>
                    </tr>
                </thead>

                {/* BODY */}
                <tbody className="divide-y">
                    {activities.map((a, index) => (
                        <tr
                            key={a.id}
                            className={`transition hover:bg-green-50 ${index % 2 === 0 ? "bg-white" : "bg-gray-50"
                                }`}
                        >
                            {/* ACTIVITY */}
                            <td className="px-6 py-2 font-medium text-gray-800 max-w-xs truncate">
                                {a.project_goal}
                            </td>

                            {/* DONORS */}
                            <td className="px-6 py-2">
                                {a.donors?.length
                                    ? a.donors.map(d => d.donor_code).join(", ")
                                    : "-"}
                            </td>

                            {/* PROJECT */}
                            <td className="px-6 py-2">
                                {a.project?.project_code ?? "-"}
                            </td>

                            {/* DATE */}
                            <td className="px-6 py-2 text-gray-600">
                                {formatDate(a.start_date)}
                            </td>

                            {/* DATE */}
                            <td className="px-6 py-2 text-gray-600">
                                {formatDate(a.end_date)}
                            </td>

                            {/* Program */}
                            <td className="px-6 py-2">
                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                    {a.program?.name}
                                </span>
                            </td>

                            {/* ACTION */}
                            <td className="px-6 py-2 text-center">
                                <ActionMenu
                                    activity={a}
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

function ActionMenu({ activity, currentUser, onEdit, onDelete, onView }) {
    const [open, setOpen] = useState(false);
    const isAdmin = currentUser?.role === "admin";
    const isOwner = currentUser?.id === activity.user_id;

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
                            onView(activity);
                            setOpen(false);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                        <Eye size={18} />
                    </button>

                    {(isAdmin || isOwner) && (
                        <button
                            onClick={() => {
                                onEdit(activity);
                                setOpen(false);
                            }}
                            className="w-full px-3 py-2 flex gap-2 text-green-600 hover:bg-green-50"
                        >
                            <Pencil size={18} />
                        </button>
                    )}

                    {(isAdmin || isOwner) && (
                        <button
                            onClick={() => {
                                onDelete(activity.id);
                                setOpen(false);
                            }}
                            className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
