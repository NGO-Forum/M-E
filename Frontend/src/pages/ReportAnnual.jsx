import { useEffect, useMemo, useState } from "react";
import {
  Folder,
  Settings2,
  ChevronDown,
  Download,
  X,
  FileText,
  File,
  Loader,
  Pencil,
  Save,
  Eye,
} from "lucide-react";
import api from "../api/api";

export default function ReportAnnual() {
  const TEMPLATE_CODE = "ngof_annual";

  const [years, setYears] = useState([]);
  const [year, setYear] = useState("");
  const [scope, setScope] = useState("all");
  const [exportOpen, setExportOpen] = useState(false);

  const [loadingYears, setLoadingYears] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [generated, setGenerated] = useState(false);
  const [reportId, setReportId] = useState(null);

  // server JSON
  const [reportJson, setReportJson] = useState(null);

  // editable JSON
  const [draftJson, setDraftJson] = useState(null);
  const [editMode, setEditMode] = useState(false);

  useEffect(() => {
    const fetchYears = async () => {
      setLoadingYears(true);
      setError("");
      try {
        const res = await api.get("/projects/years");
        const list = Array.isArray(res.data) ? res.data : [];
        setYears(list);
        if (list.length > 0) setYear(String(list[0]));
        else setYear("");
      } catch (e) {
        console.error(e);
        setError("Failed to load years from database.");
        setYears([]);
        setYear("");
      } finally {
        setLoadingYears(false);
      }
    };

    fetchYears();
  }, []);

  const dateFrom = useMemo(() => (year ? `${year}-01-01` : ""), [year]);
  const dateTo = useMemo(() => (year ? `${year}-12-31` : ""), [year]);

  const handleClear = () => {
    setGenerated(false);
    setExportOpen(false);
    setReportId(null);
    setReportJson(null);
    setDraftJson(null);
    setEditMode(false);
    setError("");
  };

  const downloadGetFile = async (url, filename) => {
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
  };

  const handleGenerate = async () => {
    if (!year) {
      setError("Please select a year.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        template: TEMPLATE_CODE,
        scope,
        date_from: dateFrom,
        date_to: dateTo,
      };

      const res = await api.post("/reports/custom/generate", payload);

      setReportId(res.data.report_id);
      setReportJson(res.data.report_json);

      // ✅ prepare editable draft
      setDraftJson(structuredClone(res.data.report_json));
      setEditMode(false);

      setGenerated(true);
    } catch (e) {
      console.error(e);
      setError(
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        "Generate failed"
      );
      setGenerated(false);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPdf = async () => {
    if (!reportId) return;
    try {
      await downloadGetFile(
        `/reports/${reportId}/export/pdf`,
        `report-${reportId}.pdf`
      );
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.error || "Export PDF failed (500).");
    }
  };

  const handleExportWord = async () => {
    if (!reportId) return;
    try {
      await downloadGetFile(
        `/reports/${reportId}/export/word`,
        `report-${reportId}.docx`
      );
    } catch (e) {
      console.error(e);
      alert(e?.response?.data?.error || "Export Word failed (500).");
    }
  };

  const toggleEdit = () => {
    if (!reportJson) return;

    if (!editMode) {
      setDraftJson(structuredClone(reportJson));
      setEditMode(true);
    } else {
      // cancel edit
      setDraftJson(structuredClone(reportJson));
      setEditMode(false);
    }
  };

  const handleSave = async () => {
    if (!reportId || !draftJson) return;

    setSaving(true);
    setError("");
    try {
      await api.put(`/reports/${reportId}`, {
        report_json: draftJson, // ✅ must be array/object, not string
        title: draftJson?.meta?.title,
        status: "draft",
      });

      // refresh from server
      const res = await api.get(`/reports/${reportId}`);
      setReportJson(res.data.report_json);
      setDraftJson(structuredClone(res.data.report_json));
      setEditMode(false);
    } catch (e) {
      console.error(e);
      setError(
        e?.response?.data?.message ||
        e?.response?.data?.error ||
        "Save failed"
      );
    } finally {
      setSaving(false);
    }
  };

  const doc = editMode ? draftJson : reportJson;

  return (
    <div className="min-h-full">
      {/* Header */}
      <div className="bg-white p-6 rounded-xl shadow border flex items-center gap-4">
        <Folder className="text-green-700" size={28} />
        <h1 className="text-3xl font-semibold text-green-700">
          NGOF Annual Report
        </h1>
      </div>

      <div className="mt-4 overflow-x-auto h-[80vh] small-scrollbar">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-lg border border-emerald-100 shadow-sm overflow-hidden">
              <div className="h-2 bg-green-600" />

              <div className="p-5">
                <div className="flex items-center gap-2 mb-5">
                  <Settings2 className="text-slate-700" size={18} />
                  <h2 className="font-semibold text-slate-800">
                    Annual Report Configuration
                  </h2>
                </div>

                {error && (
                  <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                  {/* YEAR */}
                  <div className="mb-6">
                    <p className="text-xs font-extrabold tracking-widest text-emerald-700">
                      REPORTING YEAR
                    </p>

                    <div className="mt-2 relative">
                      <select
                        className="w-full appearance-none rounded-xl border border-emerald-100 bg-emerald-50/50 px-4 py-3 pr-10 outline-none focus:ring-2 focus:ring-green-500"
                        value={year}
                        onChange={(e) => setYear(e.target.value)}
                        disabled={loadingYears || loading || saving}
                      >
                        {!years.length ? (
                          <option value="">
                            {loadingYears ? "Loading..." : "No years found"}
                          </option>
                        ) : (
                          years.map((y) => (
                            <option key={y} value={String(y)}>
                              {y}
                            </option>
                          ))
                        )}
                      </select>

                      <ChevronDown
                        size={18}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none"
                      />
                    </div>
                  </div>

                  {/* COVERAGE */}
                  <div className="mb-6">
                    <p className="text-xs font-extrabold tracking-widest text-emerald-700">
                      REPORT COVERAGE
                    </p>

                    <div className="mt-2 space-y-1">
                      <CoverageOption
                        active={scope === "all"}
                        label="All Programs"
                        onClick={() => setScope("all")}
                      />
                    </div>
                  </div>
                </div>

                {/* Generate */}
                <div className="flex justify-center">
                  <button
                    onClick={handleGenerate}
                    disabled={loading || loadingYears || saving || !year}
                    className={[
                      "px-5 rounded-xl py-2 font-semibold flex items-center justify-center gap-2",
                      loading || loadingYears || saving || !year
                        ? "bg-slate-300 text-slate-600 cursor-not-allowed"
                        : "bg-green-700 text-white hover:bg-green-800",
                    ].join(" ")}
                  >
                    {loading ? (
                      <>
                        <Loader className="animate-spin" size={18} />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Folder size={18} className="text-white" />
                        Generate Annual Report
                      </>
                    )}
                  </button>
                </div>

                {generated && reportId && (
                  <div className="mt-4 text-xs text-slate-500 text-center">
                    Saved Report ID:{" "}
                    <span className="font-semibold">{reportId}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-bold text-green-700">Report Preview</h2>

              {generated && (
                <div className="flex items-center gap-2">
                  {/* Edit / Save */}
                  <button
                    onClick={toggleEdit}
                    className={[
                      "inline-flex items-center gap-2 rounded-xl px-4 py-2 font-semibold border",
                      editMode
                        ? "bg-white text-slate-800 hover:bg-slate-50"
                        : "bg-emerald-600 text-white hover:bg-emerald-700 border-emerald-600",
                    ].join(" ")}
                  >
                    {editMode ? <Eye size={16} /> : <Pencil size={16} />}
                    {editMode ? "Preview" : "Edit"}
                  </button>

                  {editMode && (
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className={[
                        "inline-flex items-center gap-2 rounded-xl bg-indigo-600 text-white px-4 py-2 font-semibold hover:bg-indigo-700",
                        saving ? "opacity-70 cursor-not-allowed" : "",
                      ].join(" ")}
                    >
                      {saving ? (
                        <>
                          <Loader className="animate-spin" size={16} />
                          Saving...
                        </>
                      ) : (
                        <>
                          <Save size={16} />
                          Save
                        </>
                      )}
                    </button>
                  )}

                  {/* Export */}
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
                      <div className="absolute right-0 mt-1 w-28 rounded-xl border bg-white shadow z-50 overflow-hidden">
                        <button
                          onClick={() => {
                            setExportOpen(false);
                            handleExportPdf();
                          }}
                          className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-red-50"
                        >
                          <File size={16} className="text-red-600" />
                          PDF
                        </button>

                        <button
                          onClick={() => {
                            setExportOpen(false);
                            handleExportWord();
                          }}
                          className="flex items-center gap-2 w-full text-left px-4 py-2 hover:bg-blue-50"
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
                      Select year and click Generate
                    </p>
                    <p className="mt-1 text-sm text-slate-400">
                      The annual template report preview will appear here
                    </p>
                  </div>
                </div>
              ) : (
                <AnnualEditor
                  doc={doc}
                  editMode={editMode}
                  onChange={setDraftJson}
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

function CoverageOption({ active, label, onClick }) {
  return (
    <button
      onClick={onClick}
      type="button"
      className={[
        "w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition",
        active
          ? "bg-green-50 ring-1 ring-green-400"
          : "border-emerald-100 bg-white hover:bg-slate-50",
      ].join(" ")}
    >
      <Folder size={16} className="text-green-500" />
      <span className={active ? "font-semibold text-slate-900" : "text-slate-800"}>
        {label}
      </span>
    </button>
  );
}

function AnnualEditor({ doc, editMode, onChange }) {
  const title = doc?.meta?.title || "NGOF Annual Narrative Report";
  const from = doc?.meta?.period?.from || "—";
  const to = doc?.meta?.period?.to || "—";
  const sections = doc?.sections || [];

  const updateTitle = (v) => {
    const next = structuredClone(doc);
    next.meta = next.meta || {};
    next.meta.title = v;
    onChange(next);
  };

  return (
    <div className="p-8">
      {/* Title */}
      {editMode ? (
        <input
          value={title}
          onChange={(e) => updateTitle(e.target.value)}
          className="w-full text-2xl font-extrabold text-green-700 border rounded-xl px-3 py-2 outline-none focus:ring-2 focus:ring-green-500"
        />
      ) : (
        <h3 className="text-2xl font-extrabold text-green-700">{title}</h3>
      )}

      <div className="flex items-center justify-between mt-2 text-slate-600">
        <p className="text-sm">
          Period: <span className="font-semibold">{from}</span> to{" "}
          <span className="font-semibold">{to}</span>
        </p>
        <p className="text-sm text-slate-400">Sections: {sections.length}</p>
      </div>

      <div className="mt-4 border-b border-emerald-800/60" />

      {/* TOC */}
      <div className="mt-6">
        <div className="text-sm font-bold text-slate-800">Table of Contents</div>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 list-disc ml-5">
          {sections.map((s, idx) => (
            <li key={idx}>{s?.title || "Section"}</li>
          ))}
        </ul>
      </div>

      {/* ✅ SHOW ALL SECTIONS (not slice 0..3) */}
      <div className="mt-8 space-y-6">
        {sections.map((sec, secIndex) => (
          <SectionEditor
            key={secIndex}
            sec={sec}
            secIndex={secIndex}
            doc={doc}
            editMode={editMode}
            onChange={onChange}
          />
        ))}
      </div>
    </div>
  );
}

function SectionEditor({ sec, secIndex, doc, editMode, onChange }) {
  const content = sec?.content || [];

  const setBlock = (blockIndex, newBlock) => {
    const next = structuredClone(doc);
    next.sections[secIndex].content[blockIndex] = newBlock;
    onChange(next);
  };

  return (
    <div className="rounded-xl border border-slate-100 p-4">
      <div className="font-semibold text-slate-900">
        {sec?.title || "Section"}
      </div>

      <div className="mt-2 space-y-3 text-sm text-slate-700">
        {content.map((block, bi) => (
          <BlockEditor
            key={bi}
            block={block}
            editMode={editMode}
            onChange={(nb) => setBlock(bi, nb)}
          />
        ))}
      </div>
    </div>
  );
}

function BlockEditor({ block, editMode, onChange }) {
  if (block?.type === "paragraph") {
    const text = block?.text ?? "";
    return editMode ? (
      <textarea
        value={text}
        onChange={(e) => onChange({ ...block, text: e.target.value })}
        rows={4}
        className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
      />
    ) : (
      <p className="whitespace-pre-wrap">
        {text || "Data not available for this period."}
      </p>
    );
  }

  if (block?.type === "bullets") {
    const items = Array.isArray(block?.items) ? block.items : [];
    return editMode ? (
      <div className="space-y-2">
        {items.map((it, i) => (
          <input
            key={i}
            value={String(it)}
            onChange={(e) => {
              const nextItems = [...items];
              nextItems[i] = e.target.value;
              onChange({ ...block, items: nextItems });
            }}
            className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
          />
        ))}
        <button
          type="button"
          className="rounded-xl bg-slate-800 text-white px-3 py-2 text-sm"
          onClick={() => onChange({ ...block, items: [...items, ""] })}
        >
          + Add bullet
        </button>
      </div>
    ) : (
      <ul className="list-disc ml-5 space-y-1">
        {items.length ? (
          items.map((it, i) => <li key={i}>{String(it)}</li>)
        ) : (
          <li>Data not available for this period.</li>
        )}
      </ul>
    );
  }

  if (block?.type === "table") {
    const cols = block?.columns || [];
    const rows = Array.isArray(block?.rows) ? block.rows : [];
    return (
      <div className="overflow-x-auto">
        <table className="min-w-full text-xs border mt-2">
          <thead className="bg-slate-50">
            <tr>
              {cols.map((c, ci) => (
                <th key={ci} className="border px-2 py-1 text-left">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length ? (
              rows.map((r, ri) => (
                <tr key={ri}>
                  {(Array.isArray(r) ? r : []).map((cell, ci) => (
                    <td key={ci} className="border px-2 py-1">
                      {editMode ? (
                        <input
                          value={cell ?? ""}
                          onChange={(e) => {
                            const nextRows = structuredClone(rows);
                            nextRows[ri][ci] = e.target.value;
                            onChange({ ...block, rows: nextRows });
                          }}
                          className="w-full border rounded-lg px-2 py-1"
                        />
                      ) : (
                        String(cell ?? "")
                      )}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  className="border px-2 py-2 text-slate-400"
                  colSpan={cols.length || 1}
                >
                  No rows
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    );
  }

  if (block?.type === "subsection") {
    const title = block?.title || "Subsection";
    const blocks = block?.blocks || [];
    return (
      <div className="rounded-xl border border-slate-100 p-4">
        <div className="font-semibold text-slate-800">{title}</div>
        <div className="mt-3 space-y-3">
          {blocks.map((b, i) => (
            <BlockEditor
              key={i}
              block={b}
              editMode={editMode}
              onChange={(nb) => {
                const next = structuredClone(block);
                next.blocks[i] = nb;
                onChange(next);
              }}
            />
          ))}
        </div>
      </div>
    );
  }

  // NEW: Image Editor
  if (block?.type === "image") {
    return editMode ? (
      <div className="space-y-2 p-3 border border-dashed border-emerald-300 rounded-xl bg-emerald-50/30">
        <label className="text-xs font-bold text-emerald-700">IMAGE URL</label>
        <input
          value={block.url || ""}
          onChange={(e) => onChange({ ...block, url: e.target.value })}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
          placeholder="https://example.com/image.jpg"
        />
        <label className="text-xs font-bold text-emerald-700">CAPTION</label>
        <input
          value={block.caption || ""}
          onChange={(e) => onChange({ ...block, caption: e.target.value })}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-green-500"
          placeholder="Image caption..."
        />
      </div>
    ) : (
      <div className="mb-4 flex flex-col items-center">
        <img src={block.url || '/placeholder.png'} alt={block.caption || 'Report Image'} className="rounded-xl shadow-sm max-h-64 object-cover" />
        <span className="text-xs text-slate-500 mt-1">{block.caption}</span>
      </div>
    );
  }

  // NEW: Chart Editor
  if (block?.type === "chart") {
    return editMode ? (
      <div className="space-y-2 p-3 border border-dashed border-indigo-300 rounded-xl bg-indigo-50/30">
        <label className="text-xs font-bold text-indigo-700">CHART TITLE</label>
        <input
          value={block.title || ""}
          onChange={(e) => onChange({ ...block, title: e.target.value })}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <label className="text-xs font-bold text-indigo-700">CHART DATA (JSON Array)</label>
        <textarea
          value={JSON.stringify(block.data || [], null, 2)}
          onChange={(e) => {
            try {
              const parsed = JSON.parse(e.target.value);
              onChange({ ...block, data: parsed });
            } catch (err) {
              // Ignore invalid JSON while typing
            }
          }}
          rows={5}
          className="w-full rounded-lg border px-3 py-2 text-xs font-mono outline-none focus:ring-2 focus:ring-indigo-500"
        />
      </div>
    ) : (
      <div className="p-4 border rounded-xl bg-slate-50 text-center text-sm text-slate-500">
        [Chart Preview: {block.title || "Untitled Chart"}]<br />
        Switch to custom report view to see rendered chart.
      </div>
    );
  }

  return null;
}