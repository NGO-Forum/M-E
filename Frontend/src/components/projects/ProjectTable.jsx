import { useState } from "react";
import { MoreVertical, Pencil, Trash2, Eye } from "lucide-react";

export default function ProjectTable({
    projects,
    onEdit,
    onDelete,
    onView,
    currentUser
}) {

    const formatDate = (date) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="bg-white mt-6 rounded-xl shadow border">

            <table className="w-full text-sm">

                <thead className="bg-green-600 text-white">
                    <tr>
                        <th className="px-4 py-4 text-left">Programs</th>
                        <th className="px-4 py-4 text-left">Project Code</th>
                        <th className="px-4 py-4 text-left">Start Date</th>
                        <th className="px-4 py-4 text-left">End Date</th>
                        <th className="px-4 py-4 text-left">Extension</th>
                        <th className="px-4 py-4 text-right">Action</th>
                    </tr>
                </thead>

                <tbody>
                    {projects.map((p, i) => (
                        <tr key={i} className="border-t hover:bg-green-50">

                            <td className="px-4 py-4">
                                {p.programs?.map(pr => pr.name).join(", ")}
                            </td>
                            <td className="px-4 py-2 text-left">{p.project_code}</td>
                            <td className="px-4 py-2 text-left">{formatDate(p.project_start)}</td>
                            <td className="px-4 py-2 text-left">{formatDate(p.project_end)}</td>
                            <td className="px-4 py-2 text-left">{p.has_extension ? "Yes" : "No"}</td>


                            <td className="px-4 py-2 text-right">
                                <ActionMenu
                                    project={p}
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


function ActionMenu({ project, currentUser, onEdit, onDelete, onView }) {
    const [open, setOpen] = useState(false);

    const isAdmin = currentUser?.role === "admin";
    const isOwner = currentUser?.id === project.user_id;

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

                    {/* VIEW */}
                    <button
                        onClick={() => {
                            onView(project);
                            setOpen(false);
                        }}
                        className="w-full flex justify-center px-3 py-2 text-blue-600 hover:bg-blue-50"
                    >
                        <Eye size={18} />
                    </button>

                    {/* EDIT */}
                    {(isAdmin || isOwner) && (
                        <button
                            onClick={() => {
                                onEdit(project);
                                setOpen(false);
                            }}
                            className="w-full flex justify-center px-3 py-2 text-green-600 hover:bg-green-50"
                        >
                            <Pencil size={18} />
                        </button>
                    )}

                    {/* DELETE */}
                    {(isAdmin || isOwner) && (
                        <button
                            onClick={() => {
                                onDelete(project.id);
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
