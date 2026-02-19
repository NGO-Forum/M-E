import { X, CalendarDays, FolderOpen, Target } from "lucide-react";

export default function ProjectView({ project, onClose }) {
    if (!project) return null;

    const formatDate = (date) => {
        if (!date) return "-";
        return new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div
            className="fixed inset-0 bg-black/40 backdrop-blur-sm flex justify-center items-start z-50 overflow-auto p-6"
            onClick={onClose}
        >
            <div
                className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl transform transition-all duration-300 ease-out"
                onClick={(e) => e.stopPropagation()}
            >
                {/* HEADER */}
                <div className="flex justify-between items-start p-4 border-b bg-gradient-to-r from-green-600 to-green-500 text-white rounded-t-2xl">
                    <div>
                        <p className="text-xl opacity-90">
                            Project Code: {project.project_code}
                        </p>
                    </div>

                    <button
                        onClick={onClose}
                        className="rounded-full hover:bg-red-600 transition"
                    >
                        <X size={24} />
                    </button>
                </div>

                <div className="max-h-[85vh] overflow-auto small-scrollbar">
                    {/* PROGRAMS */}
                    <section className="px-6 mt-6">
                        <h3 className="text-lg font-semibold text-green-700 mb-2">
                            Project Title
                        </h3>

                        <div className="flex flex-wrap gap-2">
                            <h2 className="text-base font-bold text-gray-600">
                                {project.project_name}
                            </h2>
                        </div>
                    </section>

                    {/* CONTENT */}
                    <div className="p-6 space-y-4">

                        {/* PROGRAMS */}
                        <section>
                            <h3 className="text-lg font-semibold text-green-700 mb-3">
                                Programs
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {project.programs?.length ? (
                                    project.programs.map((p) => (
                                        <span
                                            key={p.id}
                                            className="bg-green-50 text-blue-700 text-xs px-3 py-1 rounded-full font-medium"
                                        >
                                            {p.name}
                                        </span>
                                    ))
                                ) : (
                                    <p className="text-gray-400 text-sm">
                                        No program assigned
                                    </p>
                                )}
                            </div>
                        </section>

                        {/* TIMELINE */}
                        <section>
                            <h3 className="text-lg font-semibold text-green-700 mb-4 flex items-center gap-2">
                                <CalendarDays size={18} />
                                Timeline
                            </h3>

                            <div className="grid md:grid-cols-2 gap-6 text-sm">
                                <div className="bg-gray-50 p-4 rounded-xl border">
                                    <p className="text-gray-600">Start Date: <span className="font-medium text-green-700 ml-2"> {formatDate(project.project_start)}</span></p>
                                </div>

                                <div className="bg-gray-50 p-4 rounded-xl border">
                                    <p className="text-gray-600">End Date: <span className="font-medium text-green-700 ml-2">{formatDate(project.project_end)}</span></p>
                                </div>
                            </div>

                            {Number(project.has_extension) === 1 && (
                                <div className="mt-5 bg-yellow-50 border border-yellow-200 p-5 rounded-xl">
                                    <p className="text-yellow-700 font-medium text-sm">
                                        Extension Period
                                    </p>
                                    <p className="text-sm mt-2">
                                        {formatDate(project.extension_start)} →{" "}
                                        {formatDate(project.extension_end)}
                                    </p>
                                </div>
                            )}

                        </section>

                        {/* GOAL */}
                        <section>
                            <h3 className="text-lg font-semibold text-green-700 mb-3 flex items-center gap-2">
                                <Target size={18} />
                                Project Goal
                            </h3>

                            <div className="bg-gray-50 p-5 rounded-xl border text-sm leading-relaxed">
                                {project.project_goal || "No goal provided"}
                            </div>
                        </section>

                        {/* IMPACT INDICATORS */}
                        {project.impact_indicators?.length > 0 && (
                            <section>
                                <h3 className="text-lg font-semibold text-green-700 mb-4">
                                    Impact Indicators
                                </h3>

                                <div className="space-y-4">
                                    {project.impact_indicators.map((ind, i) => (
                                        <div
                                            key={i}
                                            className="bg-green-50 border border-green-200 p-5 rounded-xl"
                                        >
                                            <p className="font-semibold text-green-800">
                                                {ind.indicator}
                                            </p>

                                            <div className="grid md:grid-cols-3 gap-6 mt-4 text-sm">
                                                <div>
                                                    <p className="text-gray-500 mb-1">Baseline</p>
                                                    <p>{ind.baseline}</p>
                                                </div>

                                                <div>
                                                    <p className="text-gray-500 mb-1">Target Year</p>
                                                    <p>{ind.target_year}</p>
                                                </div>

                                                <div>
                                                    <p className="text-gray-500 mb-1">Target Value</p>
                                                    <p>{ind.target_value}</p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* OBJECTIVES */}
                        {project.objectives?.length > 0 && (
                            <section>
                                <h3 className="text-lg font-semibold text-green-700 mb-4">
                                    Objectives & Indicators
                                </h3>

                                <div className="space-y-6">
                                    {project.objectives.map((obj, i) => (
                                        <div
                                            key={i}
                                            className="border rounded-xl p-5 bg-gray-50"
                                        >
                                            <p className="font-semibold text-gray-800">
                                                {obj.outcome}
                                            </p>

                                            <div className="mt-4 space-y-3">
                                                {obj.indicators?.map((ind, j) => (
                                                    <div
                                                        key={j}
                                                        className="bg-white border p-4 rounded-lg text-sm"
                                                    >
                                                        <p className="font-medium text-green-700">
                                                            {ind.indicator}
                                                        </p>

                                                        <div className="grid md:grid-cols-3 gap-6 mt-3">
                                                            <div>
                                                                <p className="text-gray-500 mb-1">Baseline</p>
                                                                <p>{ind.baseline}</p>
                                                            </div>

                                                            <div>
                                                                <p className="text-gray-500 mb-1">Target Year</p>
                                                                <p>{ind.target_year}</p>
                                                            </div>

                                                            <div>
                                                                <p className="text-gray-500 mb-1">Target Value</p>
                                                                <p>{ind.target_value}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* FILES */}
                        {project.files?.length > 0 && (
                            <section>
                                <h3 className="text-lg font-semibold text-green-700 mb-4 flex items-center gap-2">
                                    <FolderOpen size={18} />
                                    Project Files
                                </h3>

                                <div className="grid gap-3">
                                    {project.files.map((file, i) => (
                                        <a
                                            key={i}
                                            href={`http://127.0.0.1:8000/storage/${file.file_path}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="bg-green-100 hover:bg-green-200 text-blue-600 p-4 rounded-lg text-sm transition border"
                                        >
                                            📄 {file.file_path.split("/").pop()}
                                        </a>
                                    ))}
                                </div>
                            </section>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
