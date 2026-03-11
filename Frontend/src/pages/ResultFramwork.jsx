import { useEffect, useMemo, useRef, useState } from "react";
import {
    Folder,
    Settings2,
    ChevronDown,
    Download,
    X,
    Pen,
    Calendar,
    Loader2,
    Save,
} from "lucide-react";
import api from "../api/api";

export default function ReportFramwork() {
    const [scope] = useState("all");
    const [coverage, setCoverage] = useState("program"); // "program" | "project"

    const [programId, setProgramId] = useState("all");
    const [projectId, setProjectId] = useState("all");
    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");

    const fromRef = useRef(null);
    const toRef = useRef(null);

    const [sections, setSections] = useState({
        resultsChain: true,
        indicatorsTable: true,
        dataEntries: true,
        progressSummary: true,
    });

    const [generating, setGenerating] = useState(false);
    const [generated, setGenerated] = useState(false);

    // Data States
    const [reportData, setReportData] = useState(null);
    const [draftData, setDraftData] = useState(null); // For editing
    const [editMode, setEditMode] = useState(false);

    // --- Real Database States ---
    const [programs, setPrograms] = useState([{ id: "all", name: "All Programs" }]);
    const [projects, setProjects] = useState([{ id: "all", name: "All Projects" }]);
    const [loadingLists, setLoadingLists] = useState(true);

    // 1. FETCH PROGRAMS & PROJECTS ON MOUNT
    useEffect(() => {
        const fetchDropdownData = async () => {
            setLoadingLists(true);
            try {
                const [progRes, projRes] = await Promise.all([
                    api.get("/programs"),
                    api.get("/projects"),
                ]);

                const formattedPrograms = Array.isArray(progRes.data)
                    ? progRes.data.map((p) => ({ id: String(p.id), name: p.name }))
                    : [];

                const formattedProjects = Array.isArray(projRes.data)
                    ? projRes.data.map((p) => ({
                        id: String(p.id),
                        name: p.project_name || p.name,
                    }))
                    : [];

                setPrograms([{ id: "all", name: "All Programs" }, ...formattedPrograms]);
                setProjects([{ id: "all", name: "All Projects" }, ...formattedProjects]);
            } catch (error) {
                console.error("Failed to fetch dropdowns:", error);
            } finally {
                setLoadingLists(false);
            }
        };

        fetchDropdownData();
    }, []);

    const buildPayload = () => ({
        scope: "all",
        coverage,
        program_id: coverage === "program" && programId !== "all" ? programId : null,
        project_id: coverage === "project" && projectId !== "all" ? projectId : null,
        date_from: dateFrom || null,
        date_to: dateTo || null,
        sections,
    });

    // 2. GENERATE REPORT
    const handleGenerate = async () => {
        setGenerating(true);
        try {
            const payload = buildPayload();
            // Make a POST request to your Laravel backend
            const res = await api.post("/reports/framework/generate", payload);

            const fetchedData = res.data.framework_data || [];
            setReportData(fetchedData);
            setDraftData(structuredClone(fetchedData));
            setGenerated(true);
            setEditMode(false);
        } catch (error) {
            console.error("Failed to generate report:", error);
            alert(error?.response?.data?.message || "Failed to fetch framework data from the server.");
        } finally {
            setGenerating(false);
        }
    };

    const handleClear = () => {
        setCoverage("program");
        setProgramId("all");
        setProjectId("all");
        setDateFrom("");
        setDateTo("");
        setGenerated(false);
        setReportData(null);
        setDraftData(null);
        setEditMode(false);
    };

    // Edit Config goes back to filters
    const handleEditConfig = () => setGenerated(false);

    // Edit Data enters table editing mode
    const handleEditData = () => {
        setDraftData(structuredClone(reportData));
        setEditMode(true);
    };

    const handleCancelEdit = () => {
        setDraftData(structuredClone(reportData));
        setEditMode(false);
    };

    const handleSaveData = () => {
        setReportData(structuredClone(draftData));
        setEditMode(false);
        // Note: You can add an API call here to save changes permanently to the database if needed!
        // await api.post("/reports/framework/save", { data: draftData });
    };

    const downloadFile = async (url, payload, filename) => {
        try {
            const res = await api.post(url, payload, { responseType: "blob" });
            const blob = new Blob([res.data]);
            const objectUrl = window.URL.createObjectURL(blob);

            const link = document.createElement("a");
            link.href = objectUrl;
            link.download = filename;
            document.body.appendChild(link);
            link.click();
            link.remove();

            window.URL.revokeObjectURL(objectUrl);
        } catch (error) {
            console.error("Export Error:", error);
            alert("Failed to export file. Ensure the backend endpoint exists.");
        }
    };

    const handleExportExcel = async () => {
        if (editMode) {
            alert("Please save your changes before exporting!");
            return;
        }
        await downloadFile(
            "/reports/framework/export/excel",
            { ...buildPayload(), modified_data: reportData }, // Pass modified data if needed
            "NGOF_Result_Framework_Report.csv"
        );
    };

    return (
        <div className="min-h-full">
            {/* Page header */}
            <div className="bg-white p-6 rounded-xl shadow border flex items-center gap-4">
                <Folder className="text-green-700" size={28} />
                <h1 className="text-3xl font-semibold text-green-700">
                    NGOF Result Framework Report
                </h1>
            </div>

            {/* Content */}
            <div className="mt-4 overflow-x-auto h-[80vh] small-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">

                    {/* Left: Filters */}
                    <div className="lg:col-span-3">
                        <div className="bg-white rounded-lg border border-emerald-100 shadow-sm overflow-hidden">
                            <div className="h-2 bg-green-600" />
                            <div className="p-5">
                                <div className="flex items-center gap-2 mb-5">
                                    <Settings2 className="text-slate-700" size={18} />
                                    <h2 className="font-semibold text-slate-800">
                                        Report Configuration
                                    </h2>
                                </div>

                                <div className="flex flex-col gap-4">
                                    {/* REPORT COVERAGE */}
                                    <div>
                                        <p className="text-xs font-extrabold tracking-widest text-emerald-700 mb-2">
                                            REPORT COVERAGE
                                        </p>
                                        <div className="grid grid-cols-1 gap-2">
                                            <CoverageCard
                                                active={coverage === "program"}
                                                onClick={() => {
                                                    setCoverage("program");
                                                    setProjectId("all");
                                                }}
                                                label="All Program"
                                            />
                                            <CoverageCard
                                                active={coverage === "project"}
                                                onClick={() => {
                                                    setCoverage("project");
                                                    setProgramId("all");
                                                }}
                                                label="All Project"
                                            />
                                        </div>
                                    </div>

                                    {/* SELECT PROGRAM OR PROJECT */}
                                    <div>
                                        <p className="text-xs font-extrabold tracking-widest text-emerald-700 mb-2">
                                            SELECT {coverage.toUpperCase()}
                                        </p>
                                        <div className="relative">
                                            <select
                                                value={coverage === "program" ? programId : projectId}
                                                onChange={(e) =>
                                                    coverage === "program"
                                                        ? setProgramId(e.target.value)
                                                        : setProjectId(e.target.value)
                                                }
                                                disabled={loadingLists}
                                                className="w-full appearance-none rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
                                            >
                                                {(coverage === "program" ? programs : projects).map((item) => (
                                                    <option key={item.id} value={item.id}>
                                                        {item.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                size={18}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                                            />
                                        </div>
                                    </div>

                                    {/* DATES */}
                                    <div>
                                        <p className="text-xs font-extrabold tracking-widest text-emerald-700 mb-2">DATE FROM</p>
                                        <div className="relative">
                                            <input
                                                ref={fromRef}
                                                type="date"
                                                value={dateFrom}
                                                onChange={(e) => setDateFrom(e.target.value)}
                                                className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-green-500 text-sm"
                                            />
                                            <Calendar size={18} onClick={() => fromRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer" />
                                        </div>
                                    </div>

                                    <div>
                                        <p className="text-xs font-extrabold tracking-widest text-emerald-700 mb-2">DATE TO</p>
                                        <div className="relative">
                                            <input
                                                ref={toRef}
                                                type="date"
                                                value={dateTo}
                                                onChange={(e) => setDateTo(e.target.value)}
                                                className="w-full rounded-xl border border-emerald-100 bg-white px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-green-500 text-sm"
                                            />
                                            <Calendar size={18} onClick={() => toRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer" />
                                        </div>
                                    </div>

                                    {/* Generate Button */}
                                    <div className="mt-2">
                                        <button
                                            onClick={handleGenerate}
                                            disabled={generating || loadingLists}
                                            className="w-full px-5 rounded-xl bg-green-700 text-white py-3 font-semibold flex items-center justify-center gap-2 hover:bg-green-800 disabled:opacity-70"
                                        >
                                            {generating ? <Loader2 size={18} className="animate-spin" /> : <Folder size={18} />}
                                            Generate
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Preview */}
                    <div className="lg:col-span-9">
                        <div className="flex items-center justify-between mb-3">
                            <h2 className="text-lg font-bold text-green-700">Framework Preview</h2>

                            {generated && (
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handleExportExcel}
                                        className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-emerald-600 hover:bg-emerald-700"
                                    >
                                        <Download size={16} />
                                        Export Excel
                                    </button>

                                    {!editMode ? (
                                        <>
                                            <button
                                                onClick={handleEditData}
                                                className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-green-600 hover:bg-green-700"
                                            >
                                                <Pen size={16} />
                                                Edit
                                            </button>
                                        </>
                                    ) : (
                                        <>
                                            <button
                                                onClick={handleSaveData}
                                                className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-indigo-600 hover:bg-indigo-700"
                                            >
                                                <Save size={16} />
                                                Save
                                            </button>
                                            <button
                                                onClick={handleCancelEdit}
                                                className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-slate-600 hover:bg-slate-700"
                                            >
                                                <X size={16} />
                                                Cancel
                                            </button>
                                        </>
                                    )}

                                    <button
                                        onClick={handleClear}
                                        className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-red-600 hover:bg-red-700"
                                    >
                                        <X size={16} />
                                        Clear
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="bg-white rounded-2xl border shadow-sm h-[73vh] overflow-auto">
                            {!generated ? (
                                <div className="h-full flex items-center justify-center">
                                    <div className="text-center px-6">
                                        <Folder className="mx-auto text-green-500" size={44} />
                                        <p className="mt-4 text-lg font-semibold text-slate-600">
                                            Configure filters and click Generate
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            The Results Framework Excel-like table will appear here
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <PreviewTemplate
                                    coverage={coverage}
                                    programId={programId}
                                    projectId={projectId}
                                    programs={programs}
                                    projects={projects}
                                    dateFrom={dateFrom}
                                    dateTo={dateTo}
                                    data={editMode ? draftData : reportData}
                                    editMode={editMode}
                                    setDraftData={setDraftData}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ---------------- Preview / Excel Table UI ---------------- */
function PreviewTemplate({ coverage, programId, projectId, programs, projects, dateFrom, dateTo, data, editMode, setDraftData }) {
    const generatedDate = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
    const programName = programs.find((p) => p.id === programId)?.name || "All Programs";
    const projectName = projects.find((p) => p.id === projectId)?.name || "All Projects";

    const updateCell = (index, field, value) => {
        setDraftData((prev) => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };
            return next;
        });
    };

    return (
        <div className="p-6 inline-block min-w-full">
            {/* Report Header */}
            <div className="mb-6">
                <h3 className="text-2xl font-extrabold text-green-800">
                    Result Framework: January 2024 - December 2026
                </h3>
                <div className="text-sm text-slate-600 mt-2 grid grid-cols-2 max-w-md gap-2">
                    <span className="font-semibold">Coverage:</span>
                    <span>{coverage === "program" ? "Program" : "Project"}</span>

                    <span className="font-semibold">Selected Entity:</span>
                    <span>{coverage === "program" ? programName : projectName}</span>

                    <span className="font-semibold">Period:</span>
                    <span>{dateFrom || "Start"} to {dateTo || "End"}</span>

                    <span className="font-semibold">Generated On:</span>
                    <span>{generatedDate}</span>
                </div>
            </div>

            {/* EXCEL-LIKE DATA TABLE */}
            <div className="border border-slate-300 shadow-sm rounded-lg overflow-hidden">
                <table className="w-full text-sm text-left border-collapse min-w-[1400px]">
                    <thead className="bg-emerald-700 text-white font-semibold">
                        <tr>
                            <th className="p-3 border border-emerald-800 w-1/5">Indicator</th>
                            <th className="p-3 border border-emerald-800 w-1/5">Definition</th>
                            <th className="p-3 border border-emerald-800 w-24">Target</th>
                            <th className="p-3 border border-emerald-800 w-20 text-center">2024</th>
                            <th className="p-3 border border-emerald-800 w-20 text-center">2025</th>
                            <th className="p-3 border border-emerald-800 w-20 text-center">2026</th>
                            <th className="p-3 border border-emerald-800 w-1/6">Means of Verification</th>
                            <th className="p-3 border border-emerald-800 w-1/6">Next Actions</th>
                        </tr>
                    </thead>
                    <tbody className="align-top">
                        {data && data.length > 0 ? (
                            data.map((row, index) => {
                                // Section Row (e.g., Outcome 1...)
                                if (row.type === "section") {
                                    return (
                                        <tr key={index} className="bg-emerald-50">
                                            <td colSpan={8} className="p-3 border border-slate-300 font-bold text-emerald-900 text-base">
                                                {editMode ? (
                                                    <input
                                                        value={row.title}
                                                        onChange={(e) => updateCell(index, 'title', e.target.value)}
                                                        className="w-full bg-white border border-emerald-300 rounded px-2 py-1 outline-none focus:ring-2 focus:ring-emerald-500"
                                                    />
                                                ) : (
                                                    row.title
                                                )}
                                            </td>
                                        </tr>
                                    );
                                }

                                // Data Row
                                return (
                                    <tr key={index} className="bg-white hover:bg-slate-50 transition-colors">
                                        <td className="p-2 border border-slate-300">
                                            {editMode ? (
                                                <textarea value={row.indicator} onChange={(e) => updateCell(index, 'indicator', e.target.value)} className="w-full min-h-[60px] text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="whitespace-pre-wrap font-medium text-slate-800">{row.indicator}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300">
                                            {editMode ? (
                                                <textarea value={row.definition} onChange={(e) => updateCell(index, 'definition', e.target.value)} className="w-full min-h-[60px] text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="whitespace-pre-wrap text-slate-600">{row.definition}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300">
                                            {editMode ? (
                                                <textarea value={row.target} onChange={(e) => updateCell(index, 'target', e.target.value)} className="w-full min-h-[60px] text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="text-slate-800 font-semibold">{row.target}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300 text-center bg-slate-50/50">
                                            {editMode ? (
                                                <input value={row.y2024} onChange={(e) => updateCell(index, 'y2024', e.target.value)} className="w-full text-center text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="text-slate-700">{row.y2024}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300 text-center bg-slate-50/50">
                                            {editMode ? (
                                                <input value={row.y2025} onChange={(e) => updateCell(index, 'y2025', e.target.value)} className="w-full text-center text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="text-slate-700">{row.y2025}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300 text-center bg-slate-50/50">
                                            {editMode ? (
                                                <input value={row.y2026} onChange={(e) => updateCell(index, 'y2026', e.target.value)} className="w-full text-center text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="text-slate-700">{row.y2026}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300">
                                            {editMode ? (
                                                <textarea value={row.verification} onChange={(e) => updateCell(index, 'verification', e.target.value)} className="w-full min-h-[60px] text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="whitespace-pre-wrap text-slate-600">{row.verification}</span>
                                            )}
                                        </td>
                                        <td className="p-2 border border-slate-300">
                                            {editMode ? (
                                                <textarea value={row.nextActions} onChange={(e) => updateCell(index, 'nextActions', e.target.value)} className="w-full min-h-[60px] text-sm p-1 border rounded outline-none focus:ring-1 focus:ring-emerald-500" />
                                            ) : (
                                                <span className="whitespace-pre-wrap text-slate-600">{row.nextActions}</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })
                        ) : (
                            <tr>
                                <td colSpan={8} className="p-6 text-center text-slate-500">
                                    No framework data found for the selected criteria.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function CoverageCard({ active, onClick, label }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={[
                "w-full flex items-center gap-2 rounded-xl border px-3 py-3 text-left transition",
                active
                    ? "border-green-500 bg-green-50 ring-1 ring-green-400"
                    : "border-emerald-100 bg-white hover:bg-slate-50",
            ].join(" ")}
        >
            <span
                className={[
                    "h-4 w-4 rounded-full border flex items-center justify-center",
                    active ? "border-green-600" : "border-slate-300",
                ].join(" ")}
            >
                {active && <span className="h-2 w-2 rounded-full bg-green-600" />}
            </span>
            <span className={active ? "font-bold text-slate-900" : "font-semibold text-slate-800"}>
                {label}
            </span>
        </button>
    );
}