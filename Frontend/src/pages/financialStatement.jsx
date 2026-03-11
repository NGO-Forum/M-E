import { useState, useEffect } from "react";
import { Landmark, Search, Trash2, X } from "lucide-react";
import Swal from "sweetalert2";
import api from "../api/api";

export default function Financial() {
    const [records, setRecords] = useState([]);
    const [search, setSearch] = useState("");
    const [openForm, setOpenForm] = useState(false);
    const [file, setFile] = useState(null);

    // Preview modal
    const [previewOpen, setPreviewOpen] = useState(false);
    const [preview, setPreview] = useState(null); // {type,name,ext,text,sheets,file_url,message}
    const [activeSheet, setActiveSheet] = useState(0);

    const API_URL = import.meta.env.VITE_API_BASE_URL;

    useEffect(() => {
        fetchData();
    }, []);

    // Fetch all financial records
    const fetchData = async () => {
        try {
            const res = await api.get("/financial-statements");
            setRecords(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    // Upload new file
    const handleSubmit = async () => {
        if (!file) {
            Swal.fire("Please select a file");
            return;
        }

        try {
            const formData = new FormData();
            formData.append("attachment", file);
            formData.append("original_name", file.name);

            await api.post("/financial-statements", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });

            Swal.fire({
                icon: "success",
                title: "Uploaded successfully",
                timer: 1500,
                showConfirmButton: false,
            });

            setOpenForm(false);
            setFile(null);
            fetchData();
        } catch (err) {
            Swal.fire("Upload failed");
        }
    };

    // Delete a file
    const handleDelete = async (id) => {
        const confirm = await Swal.fire({
            title: "Delete this file?",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#16a34a",
        });

        if (confirm.isConfirmed) {
            await api.delete(`/financial-statements/${id}`);
            fetchData();
        }
    };

    // Filter records by search
    const filtered = records.filter((r) =>
        (r.original_name || "")
            .toLowerCase()
            .includes((search || "").toLowerCase())
    );

    // File icon based on extension
    const getFileIcon = (filename) => {
        if (!filename) return "📄";
        const ext = filename.split(".").pop().toLowerCase();
        if (ext === "pdf") return "📕";
        if (ext === "doc" || ext === "docx") return "📘";
        if (ext === "xls" || ext === "xlsx") return "📗";
        return "📄";
    };

    // Preview file content (PDF/DOCX text, Excel table)
    const handlePreview = async (item) => {
        const fileName = item.original_name || item.attachment?.split("/").pop();

        try {
            setPreviewOpen(true);
            setPreview({ type: "loading", name: fileName || "Preview..." });
            setActiveSheet(0);

            const res = await api.get(`/financial-statements/${item.id}/preview`);
            setPreview(res.data);
        } catch (e) {
            console.error(e);
            setPreview({
                type: "error",
                name: fileName || "Preview",
                text: "Cannot preview this file.",
            });
        }
    };

    const closePreview = () => {
        setPreviewOpen(false);
        setPreview(null);
        setActiveSheet(0);
    };

    return (
        <div>
            {/* HEADER */}
            <div className="bg-white p-6 rounded-xl shadow border flex justify-between items-center">
                <div>
                    <h2 className="text-3xl text-green-600 font-bold flex items-center gap-2">
                        <Landmark size={40} />
                        Financial Statement
                    </h2>
                    <p className="text-sm text-gray-500 mt-1">
                        Upload and manage financial documents
                    </p>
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
                            placeholder="Search file..."
                            className="pl-9 border rounded-lg px-3 py-2 focus:ring-2 focus:ring-green-500 outline-none"
                        />
                    </div>

                    <button
                        onClick={() => setOpenForm(true)}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg flex gap-2 hover:bg-green-700"
                    >
                        + Create
                    </button>
                </div>
            </div>

            {/* TABLE */}
            <div className="bg-white rounded-xl shadow border mt-6">
                <table className="w-full text-sm">
                    <thead className="bg-green-600 border-b text-white">
                        <tr>
                            <th className="p-3 text-left">File</th>
                            <th className="p-3 text-left">Uploaded</th>
                            <th className="p-3 text-center">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filtered.map((item) => {
                            const fileName =
                                item.original_name || item.attachment?.split("/").pop();

                            return (
                                <tr key={item.id} className="border-b hover:bg-gray-50">
                                    <td className="p-3">
                                        {/* PREVIEW button */}
                                        <button
                                            onClick={() => handlePreview(item)}
                                            className="text-green-600 underline flex items-center gap-2"
                                        >
                                            {getFileIcon(fileName)} {fileName}
                                        </button>

                                        {/* Optional: direct open link */}
                                        <div className="text-xs text-gray-400 mt-1">
                                            <a
                                                href={`${API_URL}/storage/${item.attachment}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="underline"
                                            >
                                                Open file
                                            </a>
                                        </div>
                                    </td>

                                    <td className="p-3">
                                        {item.created_at
                                            ? new Date(item.created_at).toLocaleDateString()
                                            : "-"}
                                    </td>

                                    <td className="p-3 text-center">
                                        <button
                                            onClick={() => handleDelete(item.id)}
                                            className="text-red-600 hover:text-red-800"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* UPLOAD MODAL */}
            {openForm && (
                <div className="fixed inset-0 bg-black/30 flex justify-center items-center">
                    <div className="bg-white p-6 rounded-xl w-96 space-y-4">
                        <h3 className="text-lg font-bold">Upload Financial File</h3>

                        <input
                            type="file"
                            accept=".pdf,.doc,.docx,.xls,.xlsx"
                            onChange={(e) => setFile(e.target.files?.[0] || null)}
                            className="w-full border rounded-lg px-3 py-2"
                        />

                        <div className="flex justify-end gap-3">
                            <button
                                onClick={() => setOpenForm(false)}
                                className="px-4 py-2 border rounded-lg"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSubmit}
                                className="px-4 py-2 bg-green-600 text-white rounded-lg"
                            >
                                Upload
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* PREVIEW MODAL */}
            {previewOpen && (
                <div className="fixed inset-0 bg-black/30 flex justify-center items-center">
                    <div className="bg-white p-6 rounded-xl w-[1000px] max-w-[95vw] space-y-3">
                        <div className="flex justify-between items-center">
                            <h3 className="text-lg font-bold">
                                {preview?.name || "Preview"}
                            </h3>
                            <button
                                onClick={closePreview}
                                className="p-2 rounded-lg border hover:bg-gray-50"
                                title="Close"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        {!preview || preview.type === "loading" ? (
                            <div className="text-sm text-gray-600">Loading...</div>
                        ) : preview.type === "excel" ? (
                            <>
                                <div className="flex gap-2 flex-wrap">
                                    {(preview.sheets || []).map((s, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setActiveSheet(idx)}
                                            className={`px-3 py-1 rounded border text-sm ${idx === activeSheet
                                                    ? "bg-green-600 text-white"
                                                    : "bg-white"
                                                }`}
                                        >
                                            {s.title}
                                        </button>
                                    ))}
                                </div>

                                <div className="border rounded-lg overflow-auto max-h-[70vh]">
                                    <table className="min-w-full text-sm">
                                        <tbody>
                                            {(preview.sheets?.[activeSheet]?.rows || []).map(
                                                (row, rIdx) => (
                                                    <tr key={rIdx} className="border-b">
                                                        {row.map((cell, cIdx) => (
                                                            <td
                                                                key={cIdx}
                                                                className="p-2 border-r whitespace-nowrap"
                                                            >
                                                                {cell ?? ""}
                                                            </td>
                                                        ))}
                                                    </tr>
                                                )
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </>
                        ) : preview.type === "text" ? (
                            <pre className="whitespace-pre-wrap text-sm border rounded-lg p-3 max-h-[70vh] overflow-auto">
                                {preview.text}
                            </pre>
                        ) : preview.type === "unsupported" ? (
                            <div className="text-sm">
                                <p className="text-red-600">{preview.message}</p>
                                {preview.file_url && (
                                    <a
                                        href={preview.file_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-green-600 underline"
                                    >
                                        Open file
                                    </a>
                                )}
                            </div>
                        ) : (
                            <pre className="whitespace-pre-wrap text-sm border rounded-lg p-3 max-h-[70vh] overflow-auto">
                                {preview.text || "Unknown preview response"}
                            </pre>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}