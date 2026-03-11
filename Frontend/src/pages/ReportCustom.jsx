import { useEffect, useMemo, useRef, useState } from "react";
import {
  Folder,
  Settings2,
  Calendar,
  ChevronDown,
  Download,
  X,
  FileText,
  File,
  Loader2,
  Pen,
  Save,
} from "lucide-react";
import api from "../api/api";
import ngofLogo from "/logo.png";

/* -------------------------
   Helpers
-------------------------- */
function toArray(v) {
  if (Array.isArray(v)) return v;
  if (v == null) return [];
  if (typeof v === "object") return Object.values(v);
  return [v];
}

function safeText(v) {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  try {
    return JSON.stringify(v);
  } catch {
    return String(v);
  }
}

function formatPeriod(from, to) {
  if (!from || !to) return "—";
  const fromDate = new Date(from);
  const toDate = new Date(to);
  const fromMonth = fromDate.toLocaleString("en-US", { month: "long" });
  const toMonth = toDate.toLocaleString("en-US", { month: "long" });
  const fromYear = fromDate.getFullYear();
  const toYear = toDate.getFullYear();
  if (fromYear === toYear) return `${fromMonth} – ${toMonth} ${fromYear}`;
  return `${fromMonth} ${fromYear} – ${toMonth} ${toYear}`;
}

/* -------------------------
   Smart Block Editor
-------------------------- */
function BlockEditor({ block, onChange }) {
  if (!block) return null;

  if (block.type === "paragraph") {
    return (
      <textarea
        value={block.text || ""}
        onChange={(e) => onChange({ ...block, text: e.target.value })}
        rows={4}
        className="w-full mb-3 rounded-xl border border-slate-200 p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
      />
    );
  }

  if (block.type === "bullets") {
    const items = toArray(block.items);
    return (
      <div className="mb-3 space-y-2">
        {items.map((it, i) => (
          <div key={i} className="flex gap-2">
            <span className="text-slate-400 mt-2">•</span>
            <input
              value={safeText(it)}
              onChange={(e) => {
                const next = [...items];
                next[i] = e.target.value;
                onChange({ ...block, items: next });
              }}
              className="w-full rounded-lg border border-slate-100 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        ))}
        <button 
          onClick={() => onChange({ ...block, items: [...items, ""] })}
          className="text-xs text-emerald-600 hover:underline font-semibold"
        >+ Add Item</button>
      </div>
    );
  }

  if (block.type === "table") {
    const cols = toArray(block.columns);
    const rows = toArray(block.rows);

    return (
      <div className="overflow-x-auto mb-4 border rounded-xl overflow-hidden">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="bg-slate-50">
              {cols.map((c, i) => (
                <th key={i} className="border border-slate-200 px-2 py-2 text-left">{safeText(c)}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, ri) => (
              <tr key={ri}>
                {toArray(r).map((cell, ci) => (
                  <td key={ci} className="border border-slate-200 p-1">
                    <input
                      value={safeText(cell)}
                      onChange={(e) => {
                        const nextRows = structuredClone(rows);
                        nextRows[ri][ci] = e.target.value;
                        onChange({ ...block, rows: nextRows });
                      }}
                      className="w-full px-2 py-1 outline-none focus:bg-emerald-50"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === "subsection") {
    const blocks = toArray(block.blocks);
    return (
      <div className="mb-4 pl-4 border-l-2 border-slate-100 bg-slate-50/30 rounded-r-lg py-2">
        <input 
          value={block.title || ""} 
          onChange={(e) => onChange({...block, title: e.target.value})}
          className="font-semibold text-slate-800 mb-2 w-full bg-transparent border-b border-transparent focus:border-emerald-300 outline-none"
        />
        {blocks.map((b, i) => (
          <BlockEditor 
            key={i} 
            block={b} 
            onChange={(nb) => {
              const nextBlocks = [...blocks];
              nextBlocks[i] = nb;
              onChange({...block, blocks: nextBlocks});
            }} 
          />
        ))}
      </div>
    );
  }

  if (block.type === "kpis") {
    const items = toArray(block.items);
    return (
      <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.map((k, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-3 bg-white">
            <input 
              value={safeText(k?.label)} 
              onChange={(e) => {
                const next = [...items];
                next[i] = {...k, label: e.target.value};
                onChange({...block, items: next});
              }}
              className="text-xs text-slate-500 w-full outline-none focus:border-b border-emerald-200 mb-1"
            />
            <input 
              value={safeText(k?.value)} 
              onChange={(e) => {
                const next = [...items];
                next[i] = {...k, value: e.target.value};
                onChange({...block, items: next});
              }}
              className="text-lg font-semibold text-slate-800 w-full outline-none focus:border-b border-emerald-200"
            />
          </div>
        ))}
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <div className="mb-4 p-4 border border-dashed border-emerald-300 rounded-xl bg-emerald-50/30">
        <label className="text-xs font-bold text-emerald-700">IMAGE URL</label>
        <input
          value={block.url || ""}
          onChange={(e) => onChange({ ...block, url: e.target.value })}
          className="w-full mb-3 rounded-lg border border-emerald-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="https://yourwebsite.com/image.png"
        />
        <label className="text-xs font-bold text-emerald-700">IMAGE CAPTION</label>
        <input
          value={block.caption || ""}
          onChange={(e) => onChange({ ...block, caption: e.target.value })}
          className="w-full rounded-lg border border-emerald-200 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
          placeholder="Brief description..."
        />
      </div>
    );
  }

  return null;
}

/* -------------------------
   Cover (Logo + Title)
-------------------------- */
function ReportCover({ doc }) {
  const title = doc?.meta?.title || "Report";
  const subtitle = doc?.meta?.subtitle || "";
  const from = doc?.meta?.period?.from || "—";
  const to = doc?.meta?.period?.to || "—";

  return (
    <div className="mb-6 rounded-2xl bg-white p-6">
      <div className="flex flex-col items-center text-center">
        <img src={ngofLogo} alt="NGOF Logo" className="h-36 w-auto mb-3" />
        <div className="mt-4 text-xl font-bold text-green-700 font-serif">
          {title}
        </div>
        {subtitle ? (
          <div className="mt-1 text-lg font-bold text-slate-800 font-serif">
            {subtitle}
          </div>
        ) : null}
        <div className="mt-2 text-sm text-slate-500">
          Period: {formatPeriod(from, to)}
        </div>
      </div>
    </div>
  );
}

/* -------------------------
   Report JSON block renderer
-------------------------- */
function BlockRenderer({ block }) {
  if (!block) return null;

  if (block.type === "paragraph") {
    const text = (block.text || "").trim();
    return (
      <p className="mb-3 text-sm leading-6 text-slate-700 whitespace-pre-wrap">
        {text ? text : <span className="text-slate-400">—</span>}
      </p>
    );
  }

  if (block.type === "bullets") {
    const items = toArray(block.items);
    return (
      <ul className="list-disc pl-6 mb-3 text-sm leading-6 text-slate-700">
        {items.length ? (
          items.map((it, i) => <li key={i}>{safeText(it)}</li>)
        ) : (
          <li className="text-slate-400">—</li>
        )}
      </ul>
    );
  }

  if (block.type === "table") {
    const cols = toArray(block.columns);
    const rows = toArray(block.rows);

    return (
      <div className="overflow-x-auto mb-4">
        <table className="w-full text-sm border border-slate-200">
          {cols.length > 0 && (
            <thead>
              <tr>
                {cols.map((c, i) => (
                  <th key={i} className="border border-slate-200 px-3 py-2 text-left bg-slate-50 text-slate-700">
                    {safeText(c)}
                  </th>
                ))}
              </tr>
            </thead>
          )}
          <tbody>
            {rows.length ? (
              rows.map((r, i) => {
                const rowArr = toArray(r);
                return (
                  <tr key={i}>
                    {rowArr.map((cell, j) => (
                      <td key={j} className="border border-slate-200 px-3 py-2">
                        {safeText(cell)}
                      </td>
                    ))}
                  </tr>
                );
              })
            ) : (
              <tr>
                <td className="border border-slate-200 px-3 py-2 text-slate-400" colSpan={Math.max(cols.length, 1)}>
                  No rows
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (block.type === "subsection") {
    const blocks = toArray(block.blocks);
    return (
      <div className="mb-4">
        <h4 className="font-semibold text-slate-800 mb-2">
          {block.title || "Subsection"}
        </h4>
        {blocks.map((b, i) => (
          <BlockRenderer key={i} block={b} />
        ))}
      </div>
    );
  }

  if (block.type === "kpis") {
    const items = toArray(block.items);
    return (
      <div className="mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        {items.length ? (
          items.map((k, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-3 bg-white">
              <div className="text-xs text-slate-500">{safeText(k?.label || "KPI")}</div>
              <div className="text-lg font-semibold text-slate-800">{safeText(k?.value ?? "—")}</div>
            </div>
          ))
        ) : (
          <div className="text-slate-400 text-sm">—</div>
        )}
      </div>
    );
  }

  if (block.type === "image") {
    return (
      <div className="mb-4 flex flex-col items-center">
        {block.url ? (
          <img src={block.url} alt={block.caption || 'Report Image'} className="rounded-xl shadow-sm max-h-80 object-contain" />
        ) : (
          <div className="h-32 w-full flex items-center justify-center bg-slate-100 rounded-xl text-slate-400 text-sm italic">
            [Image URL missing]
          </div>
        )}
        {block.caption && <span className="text-xs text-slate-500 mt-2">{block.caption}</span>}
      </div>
    );
  }

  return null;
}

/* -------------------------
   Main Component
-------------------------- */
export default function ReportCustom() {
  const [templates, setTemplates] = useState([]);
  const [template, setTemplate] = useState("");

  const [projectId, setProjectId] = useState("all");
  const [programId, setProgramId] = useState("all");
  const [donorId, setDonorId] = useState("all");

  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const fromRef = useRef(null);
  const toRef = useRef(null);

  const [projects, setProjects] = useState([{ id: "all", name: "All Projects" }]);
  const [programs, setPrograms] = useState([{ id: "all", name: "All Programs" }]);
  const [donors, setDonors] = useState([{ id: "all", name: "All Donors" }]);

  const [loadingLists, setLoadingLists] = useState(false);
  const [error, setError] = useState("");

  const [reportId, setReportId] = useState(null);
  const [reportJson, setReportJson] = useState(null);

  const [editMode, setEditMode] = useState(false);
  const [draftJson, setDraftJson] = useState(null);

  const [exportOpen, setExportOpen] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState(false);

  const selectedTemplate = useMemo(() => {
    return templates.find((t) => String(t.code ?? t.value ?? t.id) === String(template));
  }, [templates, template]);

  const templateKind = useMemo(() => {
    const txt = String(selectedTemplate?.name ?? selectedTemplate?.code ?? selectedTemplate?.value ?? template).toLowerCase();
    if (txt.includes("annual")) return "annual";
    if (txt.includes("project")) return "project";
    if (txt.includes("program")) return "program";
    if (txt.includes("donor")) return "donor";
    return "annual";
  }, [selectedTemplate, template]);

  const showProjectSelect = templateKind === "project";
  const showProgramSelect = templateKind === "program";
  const showDonorSelect = templateKind === "donor";
  const showSecondSelect = showProjectSelect || showProgramSelect || showDonorSelect;

  const selectorLabel = showProjectSelect ? "SELECT PROJECT" : showProgramSelect ? "SELECT PROGRAM" : showDonorSelect ? "SELECT DONOR" : "\u00A0";
  const compact = templateKind === "annual";

  useEffect(() => {
    const loadLists = async () => {
      setLoadingLists(true);
      try {
        const [tplRes, projRes, progRes, donorRes] = await Promise.all([
          api.get("/report-templates"),
          api.get("/projects"),
          api.get("/programs"),
          api.get("/donors"),
        ]);

        const tpl = tplRes.data || [];
        setTemplates(tpl);
        if (!template && tpl.length > 0) setTemplate(String(tpl[0]?.code ?? tpl[0]?.value ?? tpl[0]?.id ?? ""));

        setProjects([{ id: "all", name: "All Projects" }, ...toArray(projRes.data).map((p) => ({ id: String(p.id), name: p.name ?? p.project_name ?? p.title }))]);
        setPrograms([{ id: "all", name: "All Programs" }, ...toArray(progRes.data).map((p) => ({ id: String(p.id), name: p.name ?? p.program_name ?? p.title }))]);
        setDonors([{ id: "all", name: "All Donors" }, ...toArray(donorRes.data).map((d) => ({ id: String(d.id ?? d.donor_code ?? d.code), name: d.name ?? d.donor_name ?? d.donor_code }))]);
      } catch (e) {
        console.error(e);
        setError("Failed to load lists.");
      } finally {
        setLoadingLists(false);
      }
    };
    loadLists();
  }, []);

  useEffect(() => {
    setProjectId("all");
    setProgramId("all");
    setDonorId("all");
  }, [template]);

  const handleClear = () => {
    setProjectId("all");
    setProgramId("all");
    setDonorId("all");
    setDateFrom("");
    setDateTo("");
    setGenerated(false);
    setExportOpen(false);
    setReportId(null);
    setReportJson(null);
    setEditMode(false);
    setDraftJson(null);
    setError("");
  };

  const downloadGetFile = async (url, filename) => {
    try {
      const res = await api.get(url, { responseType: "blob" });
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
      alert("Failed to export file. The server may have timed out or encountered an error.");
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    setExportOpen(false);
    setError("");

    try {
      const payload = {
        template,
        scope: templateKind === "annual" ? "all" : templateKind,
        project_id: projectId !== "all" ? Number(projectId) : null,
        program_id: programId !== "all" ? Number(programId) : null,
        donor_code: donorId !== "all" ? String(donorId) : null,
        date_from: dateFrom || null,
        date_to: dateTo || null,
      };

      const res = await api.post("/reports/custom/generate", payload);

      setGenerated(true);
      setReportId(res.data.report_id);
      setReportJson(res.data.report_json);

      setEditMode(false);
      setDraftJson(structuredClone(res.data.report_json));
    } catch (e) {
      console.error("ERROR:", e?.response?.data || e);
      setGenerated(false);
      setReportId(null);
      setReportJson(null);
      setError(e?.response?.data?.message || e.message || "Generate failed");
    } finally {
      setGenerating(false);
    }
  };

  const handleEdit = () => {
    if (!reportJson) return;
    setError("");
    setEditMode(true);
    setDraftJson(structuredClone(reportJson));
  };

  const handleCancelEdit = () => {
    setEditMode(false);
    setDraftJson(structuredClone(reportJson));
    setError("");
  };

  const handleSave = async () => {
    if (!reportId || !draftJson) return;
    setError("");

    try {
      await api.put(`/reports/${reportId}`, {
        report_json: draftJson,
        title: draftJson?.meta?.title || "Custom Report",
        status: "draft",
      });

      setReportJson(structuredClone(draftJson));
      setEditMode(false);
    } catch (e) {
      console.error("SAVE ERROR:", e?.response?.data || e);
      setError(e?.response?.data?.message || e.message || "Save failed");
    }
  };

  const handleExportPdf = async () => {
    if (!reportId) return;
    if (editMode) {
        alert("Please save your edits before exporting!");
        return;
    }
    setExportOpen(false);
    await downloadGetFile(`/reports/${reportId}/export/pdf`, `Report-${reportId}.pdf`);
  };

  const handleExportWord = async () => {
    if (!reportId) return;
    if (editMode) {
        alert("Please save your edits before exporting!");
        return;
    }
    setExportOpen(false);
    await downloadGetFile(`/reports/${reportId}/export/word`, `Report-${reportId}.docx`);
  };

  const updateSection = (secIdx, blockIdx, newBlock) => {
    const next = structuredClone(draftJson);
    next.sections[secIdx].content[blockIdx] = newBlock;
    setDraftJson(next);
  };

  return (
    <div className="min-h-full">
      <div className="bg-white p-6 rounded-xl shadow border flex items-center gap-4">
        <Folder className="text-green-700" size={28} />
        <h1 className="text-3xl font-semibold text-green-700">Customized Report</h1>
      </div>

      <div className="mt-4 overflow-x-auto h-[80vh] small-scrollbar">
        <div className="grid grid-cols-1 gap-4">
          
          {/* Filters */}
          <div>
            <div className="bg-white rounded-2xl border shadow-sm overflow-hidden">
              <div className="h-1.5 bg-green-600" />
              <div className="p-5">
                <div className="flex items-center gap-2 mb-5">
                  <Settings2 className="text-slate-700" size={18} />
                  <h2 className="font-semibold text-slate-800">Report Filters</h2>
                </div>

                <div className="grid gap-4 items-end grid-cols-1 md:grid-cols-[1.6fr_1.2fr_1fr_1fr_180px]">
                  <div>
                    <p className="text-xs font-bold tracking-widest text-slate-500 mb-2">TEMPLATE</p>
                    <div className="relative">
                      <select value={template} onChange={(e) => setTemplate(e.target.value)} className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 outline-none focus:ring-2 focus:ring-emerald-500">
                        {templates.length ? templates.map((t) => (
                            <option key={t.id ?? t.code ?? t.value} value={t.code ?? t.value ?? t.id}>{t.name}</option>
                        )) : (
                          <>
                            <option value="ngof_annual">NGOF Annual Report</option>
                            <option value="ngof_project">NGOF Project Report</option>
                            <option value="ngof_program">NGOF Program Report</option>
                            <option value="ngof_donor">NGOF Donor Report</option>
                          </>
                        )}
                      </select>
                      <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                    </div>
                  </div>

                  {!compact && showSecondSelect && (
                    <div>
                      <p className="text-xs font-bold tracking-widest text-slate-500 mb-2">{selectorLabel}</p>
                      <div className="relative">
                        {showProjectSelect && (
                          <select value={projectId} onChange={(e) => setProjectId(e.target.value)} className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 outline-none focus:ring-2 focus:ring-emerald-500">
                            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                          </select>
                        )}
                        {showProgramSelect && (
                          <select value={programId} onChange={(e) => setProgramId(e.target.value)} className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 outline-none focus:ring-2 focus:ring-emerald-500">
                            {programs.map((pro) => <option key={pro.id} value={pro.id}>{pro.name}</option>)}
                          </select>
                        )}
                        {showDonorSelect && (
                          <select value={donorId} onChange={(e) => setDonorId(e.target.value)} className="h-12 w-full appearance-none rounded-2xl border border-slate-200 bg-white px-4 pr-10 outline-none focus:ring-2 focus:ring-emerald-500">
                            {donors.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                          </select>
                        )}
                        <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
                      </div>
                    </div>
                  )}

                  <div>
                    <p className="text-xs font-bold tracking-widest text-slate-500 mb-2">DATE FROM</p>
                    <div className="relative">
                      <input ref={fromRef} type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-11 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
                      <Calendar size={18} onClick={() => fromRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer" />
                    </div>
                  </div>

                  <div>
                    <p className="text-xs font-bold tracking-widest text-slate-500 mb-2">DATE TO</p>
                    <div className="relative">
                      <input ref={toRef} type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-12 w-full rounded-2xl border border-slate-200 bg-white px-4 pr-11 text-sm outline-none focus:ring-2 focus:ring-emerald-500" />
                      <Calendar size={18} onClick={() => toRef.current?.showPicker?.()} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer" />
                    </div>
                  </div>

                  <div>
                    <button disabled={generating || loadingLists} onClick={handleGenerate} className="h-12 w-full rounded-2xl bg-green-700 text-white font-semibold flex items-center justify-center gap-2 hover:bg-green-800 disabled:opacity-60">
                      {generating ? <Loader2 className="animate-spin" size={18} /> : <Folder size={18} />} Generate
                    </button>
                  </div>
                </div>
                {error && <div className="mt-4 whitespace-pre-wrap rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
              </div>
            </div>
          </div>

          {/* Preview Panel */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-green-700">Report Preview</h2>

              {generated && (
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <button onClick={() => setExportOpen((v) => !v)} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 text-white px-4 py-2 font-semibold hover:bg-blue-700">
                      <Download size={16} /> Export <ChevronDown size={16} />
                    </button>
                    {exportOpen && (
                      <div className="absolute right-0 mt-1 w-24 rounded-xl border bg-white shadow z-50 overflow-hidden">
                        <button onClick={handleExportPdf} className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-red-50">
                          <File size={16} className="text-red-600" /> PDF
                        </button>
                        <button onClick={handleExportWord} className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-blue-50">
                          <FileText size={16} className="text-blue-600" /> Word
                        </button>
                      </div>
                    )}
                  </div>

                  {!editMode ? (
                    <button onClick={handleEdit} className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-green-600 hover:bg-green-700">
                      <Pen size={16} /> Edit
                    </button>
                  ) : (
                    <>
                      <button onClick={handleSave} className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-emerald-600 hover:bg-emerald-700">
                        <Save size={16} /> Save
                      </button>
                      <button onClick={handleCancelEdit} className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-slate-600 hover:bg-slate-700">
                        <X size={16} /> Cancel
                      </button>
                    </>
                  )}

                  <button onClick={handleClear} className="inline-flex items-center gap-2 rounded-xl text-white border px-4 py-2 font-semibold bg-red-600 hover:bg-red-700">
                    <X size={16} /> Clear
                  </button>
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border shadow-sm h-[73vh] overflow-auto small-scrollbar">
              {!generated ? (
                <div className="h-full flex items-center justify-center">
                  <div className="text-center px-6">
                    <Folder className="mx-auto text-green-500 mb-2" size={44} />
                    <p className="mt-4 text-lg font-semibold text-slate-600">Configure filters and click Generate</p>
                    <p className="mt-1 text-sm text-slate-400">Your customized report will appear here</p>
                  </div>
                </div>
              ) : (
                <div className="p-8">
                  {/* Title & Cover */}
                  {editMode ? (
                    <div className="mb-8 text-center border-b pb-4">
                      <img src={ngofLogo} alt="Logo" className="h-24 mx-auto mb-4" />
                      <input 
                        value={draftJson.meta?.title || ""} 
                        onChange={e => {
                          const n = structuredClone(draftJson);
                          n.meta.title = e.target.value;
                          setDraftJson(n);
                        }}
                        className="text-3xl font-bold text-center text-green-700 border-b-2 border-dashed border-emerald-300 outline-none w-full max-w-2xl bg-transparent"
                      />
                      <p className="text-slate-500 mt-2">Period: {formatPeriod(draftJson.meta?.period?.from, draftJson.meta?.period?.to)}</p>
                    </div>
                  ) : (
                    <ReportCover doc={reportJson} />
                  )}

                  {/* Render Editor / Viewer Blocks */}
                  <div className="space-y-8">
                    {toArray(editMode ? draftJson?.sections : reportJson?.sections).map((sec, secIdx) => (
                      <div key={secIdx} className="border border-slate-100 rounded-xl p-4 bg-white shadow-sm">
                        <h3 className="text-lg font-bold text-green-700 mb-4 border-b border-green-50 pb-2">
                          {sec.title || "Section"}
                        </h3>

                        <div className="space-y-3">
                          {toArray(sec.content).map((block, bi) => (
                            <div key={bi}>
                              {editMode ? (
                                <BlockEditor 
                                  block={block} 
                                  onChange={(newBlock) => updateSection(secIdx, bi, newBlock)} 
                                />
                              ) : (
                                <BlockRenderer block={block} />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}