import { useMemo, useState, useRef } from "react";
import {
    Folder,
    Settings2,
    Calendar,
    ChevronDown,
    Printer,
    Download,
    X,
    FileText,
    FileSpreadsheet,
    File,
} from "lucide-react";
import api from "../api/api";

export default function ReportCustom() {
    const [scope, setScope] = useState("all"); // all | project | donor
    const [projectId, setProjectId] = useState("all");
    const [donorId, setDonorId] = useState("all");

    const fromRef = useRef(null);
    const toRef = useRef(null);

    const [exportOpen, setExportOpen] = useState(false);

    const [dateFrom, setDateFrom] = useState("");
    const [dateTo, setDateTo] = useState("");
    const [sector, setSector] = useState("");
    const [format, setFormat] = useState("summary"); // summary | detailed

    const [sections, setSections] = useState({
        resultsChain: true,
        indicatorsTable: true,
        dataEntries: true,
        progressSummary: true,
    });

    const [generated, setGenerated] = useState(false);

    // Mock lists (replace later with API)
    const projects = useMemo(
        () => [
            { id: "all", name: "All Projects" },
            { id: "p1", name: "Project A" },
            { id: "p2", name: "Project B" },
        ],
        []
    );

    const donors = useMemo(
        () => [
            { id: "all", name: "All Donors" },
            { id: "d1", name: "EU Delegation" },
            { id: "d2", name: "UNICEF" },
        ],
        []
    );

    const scopeLabel = useMemo(() => {
        if (scope === "project") return "Project";
        if (scope === "donor") return "Donor";
        return "All";
    }, [scope]);

    const toggleSection = (key) => {
        setSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const handleGenerate = () => setGenerated(true);

    const handleClear = () => {
        setScope("all");
        setProjectId("all");
        setDonorId("all");
        setDateFrom("");
        setDateTo("");
        setSector("");
        setFormat("summary");
        setSections({
            resultsChain: true,
            indicatorsTable: true,
            dataEntries: true,
            progressSummary: true,
        });
        setGenerated(false);
    };

    const handlePrint = () => window.print();

    const downloadFile = async (url, payload, filename) => {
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
    };

    const buildPayload = () => ({
        scope,
        project_id: projectId,
        donor_id: donorId,
        date_from: dateFrom || null,
        date_to: dateTo || null,
        sector: sector || null,
        format,
        sections,
    });

    const handleExportPdf = async () => {
        await downloadFile("/reports/custom/export/pdf", buildPayload(), "custom-report.pdf");
    };

    const handleExportExcel = async () => {
        await downloadFile("/reports/custom/export/excel", buildPayload(), "custom-report.xlsx");
    };

    const handleExportWord = async () => {
        await downloadFile("/reports/custom/export/word", buildPayload(), "custom-report.docx");
    };

    return (
        <div className="min-h-full">
            {/* Page header */}
            <div className="bg-white p-6 rounded-xl shadow border flex items-center gap-4">
                <Folder className="text-green-700" size={28} />
                <h1 className="text-3xl font-semibold text-green-700">
                    Customized Report
                </h1>
            </div>

            {/* Content */}
            <div className="mt-4 overflow-x-auto h-[80vh] small-scrollbar">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    {/* Left: Filters */}
                    <div className="lg:col-span-4">
                        <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
                            <div className="h-1.5 bg-green-600" />

                            <div className="p-5">
                                <div className="flex items-center gap-2 mb-5">
                                    <Settings2 className="text-slate-700" size={18} />
                                    <h2 className="font-semibold text-slate-800">
                                        Report Filters
                                    </h2>
                                </div>

                                {/* Report Scope */}
                                <div className="mb-5">
                                    <p className="text-xs font-bold tracking-widest text-slate-500">
                                        REPORT SCOPE
                                    </p>

                                    <div className="mt-2 grid grid-cols-3 gap-2">
                                        <ScopeButton
                                            active={scope === "all"}
                                            onClick={() => setScope("all")}
                                            label="All"
                                        />
                                        <ScopeButton
                                            active={scope === "project"}
                                            onClick={() => setScope("project")}
                                            label="Project"
                                        />
                                        <ScopeButton
                                            active={scope === "donor"}
                                            onClick={() => setScope("donor")}
                                            label="Donor"
                                        />
                                    </div>
                                </div>

                                {/* Select Project */}
                                {scope === "project" && (
                                    <div className="mb-5">
                                        <p className="text-xs font-bold tracking-widest text-slate-500">
                                            SELECT PROJECT
                                        </p>

                                        <div className="mt-2 relative">
                                            <select
                                                value={projectId}
                                                onChange={(e) => setProjectId(e.target.value)}
                                                className="w-full appearance-none rounded-xl border bg-emerald-50/40 px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-emerald-500"
                                            >
                                                {projects.map((p) => (
                                                    <option key={p.id} value={p.id}>
                                                        {p.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                size={18}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Select Donor */}
                                {scope === "donor" && (
                                    <div className="mb-5">
                                        <p className="text-xs font-bold tracking-widest text-slate-500">
                                            SELECT DONOR
                                        </p>

                                        <div className="mt-2 relative">
                                            <select
                                                value={donorId}
                                                onChange={(e) => setDonorId(e.target.value)}
                                                className="w-full appearance-none rounded-xl border bg-emerald-50/40 px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-emerald-500"
                                            >
                                                {donors.map((d) => (
                                                    <option key={d.id} value={d.id}>
                                                        {d.name}
                                                    </option>
                                                ))}
                                            </select>
                                            <ChevronDown
                                                size={18}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* Date range */}
                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    {/* DATE FROM */}
                                    <div>
                                        <label className="text-xs font-bold tracking-widest text-slate-500">
                                            DATE FROM
                                        </label>

                                        <div className="relative mt-2">
                                            <input
                                                ref={fromRef}
                                                type="date"
                                                value={dateFrom}
                                                onChange={(e) => setDateFrom(e.target.value)}
                                                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm
                                                    shadow-sm outline-none transition
                                                    focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                            />

                                            <Calendar
                                                size={18}
                                                onClick={() => fromRef.current?.showPicker()}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                                            />
                                        </div>
                                    </div>

                                    {/* DATE TO */}
                                    <div>
                                        <label className="text-xs font-bold tracking-widest text-slate-500">
                                            DATE TO
                                        </label>

                                        <div className="relative mt-2">
                                            <input
                                                ref={toRef}
                                                type="date"
                                                value={dateTo}
                                                onChange={(e) => setDateTo(e.target.value)}
                                                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 pr-11 text-sm
                                                    shadow-sm outline-none transition
                                                    focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                                            />

                                            <Calendar
                                                size={18}
                                                onClick={() => toRef.current?.showPicker()}
                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Sector / thematic */}
                                <div className="mb-5">
                                    <p className="text-xs font-bold tracking-widest text-slate-500">
                                        SECTOR / THEMATIC AREA
                                    </p>
                                    <input
                                        value={sector}
                                        onChange={(e) => setSector(e.target.value)}
                                        placeholder="e.g., Education, Health..."
                                        className="mt-2 w-full rounded-xl border bg-emerald-50/40 px-4 py-3 outline-none focus:ring-2 focus:ring-emerald-500"
                                    />
                                </div>

                                {/* Report format */}
                                <div className="mb-5">
                                    <p className="text-xs font-bold tracking-widest text-slate-500">
                                        REPORT FORMAT
                                    </p>

                                    <div className="mt-2 relative">
                                        <select
                                            value={format}
                                            onChange={(e) => setFormat(e.target.value)}
                                            className="w-full appearance-none rounded-xl border bg-emerald-50/40 px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-emerald-500"
                                        >
                                            <option value="summary">Summary</option>
                                            <option value="detailed">Detailed</option>
                                        </select>
                                        <ChevronDown
                                            size={18}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 cursor-pointer"
                                        />
                                    </div>
                                </div>

                                {/* Generate */}
                                <div className="flex justify-center">
                                    <button
                                        onClick={handleGenerate}
                                        className="px-5 rounded-xl bg-green-700 text-white py-2 font-semibold flex items-center justify-center gap-2 hover:bg-green-800"
                                    >
                                        <Folder size={18} className="text-white" />
                                        Generate
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Preview */}
                    <div className="lg:col-span-8">
                        {/* Header row */}
                        <div className="flex items-center justify-between mb-3">
                            {/* Title always */}
                            <h2 className="text-lg font-bold text-green-700">Report Preview</h2>

                            {/* Buttons only when generated = true (or false, your choice) */}
                            {generated && (
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={handlePrint}
                                        className="inline-flex items-center gap-2 rounded-xl bg-green-600 text-white px-4 py-2 font-semibold hover:bg-green-700"
                                    >
                                        <Printer size={16} />
                                        Print
                                    </button>

                                    <div className="relative">
                                        <button
                                            onClick={() => setExportOpen((v) => !v)}
                                            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 text-white px-4 py-2 font-semibold hover:bg-blue-700"
                                        >
                                            <Download size={16} />
                                            Export
                                            <ChevronDown size={16} />
                                        </button>

                                        {exportOpen && (
                                            <div className="absolute right-0 mt-0 w-24 rounded-xl border bg-white shadow z-50 overflow-hidden">

                                                {/* PDF */}
                                                <button
                                                    onClick={() => {
                                                        setExportOpen(false);
                                                        handleExportPdf();
                                                    }}
                                                    className="flex items-center gap-2 w-full text-left px-4 py-1 hover:bg-red-50"
                                                >
                                                    <File size={16} className="text-red-600" />
                                                    PDF
                                                </button>

                                                {/* Excel */}
                                                <button
                                                    onClick={() => {
                                                        setExportOpen(false);
                                                        handleExportExcel();
                                                    }}
                                                    className="flex items-center gap-2 w-full text-left px-4 py-1 hover:bg-green-50"
                                                >
                                                    <FileSpreadsheet size={16} className="text-green-600" />
                                                    Excel
                                                </button>

                                                {/* Word */}
                                                <button
                                                    onClick={() => {
                                                        setExportOpen(false);
                                                        handleExportWord();
                                                    }}
                                                    className="flex items-center gap-2 w-full text-left px-4 py-1 hover:bg-blue-50"
                                                >
                                                    <FileText size={16} className="text-blue-600" />
                                                    Word
                                                </button>
                                            </div>
                                        )}
                                    </div>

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
                                            Your customized report will appear here
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <PreviewTemplate
                                    scope={scope}
                                    projectId={projectId}
                                    donorId={donorId}
                                    projects={projects}
                                    donors={donors}
                                    dateFrom={dateFrom}
                                    dateTo={dateTo}
                                    sector={sector}
                                    format={format}
                                    sections={sections}
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

/* ---------------- helpers ---------------- */

function ScopeButton({ active, onClick, label }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={`rounded-xl border px-3 py-2 text-sm font-semibold transition ${active
                ? "border-green-400 bg-green-50 text-green-700"
                : "bg-white text-slate-600 hover:bg-emerald-50"
                }`}
        >
            {label}
        </button>
    );
}


function PreviewTemplate({
    scope,
    projectId,
    donorId,
    projects,
    donors,
    dateFrom,
    dateTo,
    sector,
    format,
    sections,
}) {
    const generatedDate = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });

    const scopeName =
        scope === "donor"
            ? donors.find((d) => d.id === donorId)?.name || "All Donors"
            : scope === "project"
                ? projects.find((p) => p.id === projectId)?.name || "All Projects"
                : "All Projects";

    // mock stats (replace with real data later)
    const stats = { total: 1, onTrack: 1, atRisk: 0, offTrack: 0 };

    return (
        <div className="p-8">
            <p className="text-xs font-bold tracking-[0.2em] text-emerald-700/70 uppercase">
                MEAL SYSTEM • RESULTS-BASED MANAGEMENT
            </p>

            <h3 className="text-4xl font-extrabold text-slate-900 mt-2">
                {format === "detailed" ? "Detailed Report" : "Summary Report"}
            </h3>

            <div className="flex items-center justify-between mt-2 text-slate-600">
                <p className="text-sm">
                    Scope: <span className="font-semibold">{scopeName}</span>
                </p>
                <p className="text-sm text-slate-400">Generated: {generatedDate}</p>
            </div>

            <div className="mt-4 border-b border-emerald-800/60" />

            {/* Programme Details */}
            <div className="mt-6 rounded-2xl bg-emerald-50/60 border p-6">
                <h4 className="font-bold text-slate-800">Programme Details</h4>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4 text-sm">
                    <InfoItem label="PROGRAMME" value="Not specified" />
                    <InfoItem label="DONOR" value="Not specified" />
                    <InfoItem label="COUNTRY" value="Not specified" />

                    <InfoItem label="SECTOR" value={sector ? sector : "Not specified"} />
                    <InfoItem label="START" value={dateFrom ? dateFrom : "—"} />
                    <InfoItem label="END" value={dateTo ? dateTo : "—"} />
                </div>
            </div>

            {/* Progress Summary */}
            {sections.progressSummary && (
                <>
                    <SectionTitle title="Progress Summary" />
                    <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                        <KpiCard title="Total Records" value={stats.total} />
                        <KpiCard title="On Track" value={stats.onTrack} tone="good" />
                        <KpiCard title="At Risk" value={stats.atRisk} tone="warn" />
                        <KpiCard title="Off Track" value={stats.offTrack} tone="bad" />
                    </div>
                </>
            )}

            {/* Results Chain */}
            {sections.resultsChain && (
                <>
                    <SectionTitle title="Results Chain" />
                    <div className="mt-3 rounded-2xl border bg-white p-4">
                        <span className="inline-flex items-center rounded-full bg-rose-700 text-white text-xs font-semibold px-3 py-1">
                            Inputs
                        </span>

                        <div className="mt-3 text-sm text-slate-500 italic">
                            No items entered
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}

function SectionTitle({ title }) {
    return (
        <div className="mt-8">
            <div className="flex items-center gap-2 text-slate-900 font-bold">
                <span>{title}</span>
            </div>
            <div className="mt-3 border-b border-slate-200" />
        </div>
    );
}

function InfoItem({ label, value }) {
    return (
        <div>
            <p className="text-xs font-bold tracking-widest text-slate-500">{label}</p>
            <p className="mt-1 font-semibold text-slate-900">{value}</p>
        </div>
    );
}

function KpiCard({ title, value, tone }) {
    const toneClass =
        tone === "good"
            ? "bg-emerald-50 border-emerald-200"
            : tone === "warn"
                ? "bg-amber-50 border-amber-200"
                : tone === "bad"
                    ? "bg-rose-50 border-rose-200"
                    : "bg-slate-50 border-slate-200";

    const valueClass =
        tone === "good"
            ? "text-emerald-700"
            : tone === "warn"
                ? "text-amber-600"
                : tone === "bad"
                    ? "text-rose-600"
                    : "text-emerald-800";

    return (
        <div className={`rounded-2xl border p-5 text-center ${toneClass}`}>
            <div className={`text-4xl font-extrabold ${valueClass}`}>{value}</div>
            <div className="mt-2 text-sm font-semibold text-slate-600">{title}</div>
        </div>
    );
}