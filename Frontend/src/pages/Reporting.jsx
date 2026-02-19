import { useState } from "react";
import { FileText, Download } from "lucide-react";

export default function Reports() {
  const [filters, setFilters] = useState({
    template: "pm",
    reportType: "activity",
    year: "2024",
    program: "All",
    donor: "All",
    datePreset: "7",
    dateFrom: "",
    dateTo: "",
  });

  /* Apply date preset */
  const applyPreset = (days) => {
    const today = new Date();
    const from = new Date();
    from.setDate(today.getDate() - days);

    setFilters({
      ...filters,
      datePreset: String(days),
      dateFrom: from.toISOString().split("T")[0],
      dateTo: today.toISOString().split("T")[0],
    });
  };

  /* Mock generated reports */
  const reports = [
    {
      name: "Q1 Progress Report – PALI",
      type: "Progress",
      audience: "Donor",
      date: "2024-03-31",
      format: "PDF",
    },
    {
      name: "Annual Indicator Summary",
      type: "Indicator",
      audience: "Global",
      date: "2024-12-31",
      format: "PDF",
    },
    {
      name: "February Activity Report",
      type: "Activity",
      audience: "PM",
      date: "2024-02-28",
      format: "Word",
    },
    {
      name: "February Activity Report",
      type: "Activity",
      audience: "PM",
      date: "2024-02-28",
      format: "Word",
    },
    {
      name: "February Activity Report",
      type: "Activity",
      audience: "PM",
      date: "2024-02-28",
      format: "Word",
    },
    {
      name: "February Activity Report",
      type: "Activity",
      audience: "PM",
      date: "2024-02-28",
      format: "Word",
    },
  ];

  return (
    <div className="space-y-2 h-full overflow-auto small-scrollbar">
      {/* Header */}
      <div>
        <h2 className="text-3xl text-green-600 font-bold flex items-center gap-2">
          <FileText size={22} />
          Reports
        </h2>
        <p className="text-sm text-gray-500 mt-1">
          Generate structured reports for PMs, Donors, and Global teams
        </p>
      </div>

      <div>
        {/* Filters */}
        <div className="bg-white rounded-xl shadow border p-6 space-y-4">
          <h3 className="font-semibold text-lg">Report Filters</h3>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">

            <Select
              label="Report Type"
              value={filters.reportType}
              onChange={(v) => setFilters({ ...filters, reportType: v })}
              options={[
                { value: "activity", label: "Activity Report" },
                { value: "progress", label: "Progress Report" },
                { value: "indicator", label: "Indicator Report" },
                { value: "beneficiary", label: "Beneficiary Report" },
              ]}
            />

            <Select
              label="Year"
              value={filters.year}
              onChange={(v) => setFilters({ ...filters, year: v })}
              options={[
                { value: "2023", label: "2023" },
                { value: "2024", label: "2024" },
                { value: "2025", label: "2025" },
              ]}
            />

            <Select
              label="Program"
              value={filters.program}
              onChange={(v) => setFilters({ ...filters, program: v })}
              options={[
                { value: "All", label: "All Programs" },
                { value: "PALI", label: "PALI" },
                { value: "SACHAS", label: "SACHAS" },
                { value: "RITI", label: "RITI" },
              ]}
            />

            <Select
              label="Donor"
              value={filters.donor}
              onChange={(v) => setFilters({ ...filters, donor: v })}
              options={[
                { value: "All", label: "All Donors" },
                { value: "USAID", label: "USAID" },
                { value: "EU", label: "EU" },
                { value: "DFAT", label: "DFAT" },
              ]}
            />

            {/* Date Preset */}
            <div>
              <label className="block text-sm font-medium mb-1">
                Date Range
              </label>
              <select
                value={filters.datePreset}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "custom") {
                    setFilters({ ...filters, datePreset: v });
                  } else {
                    applyPreset(Number(v));
                  }
                }}
                className="w-full border rounded-lg px-3 py-2 bg-white"
              >
                <option value="7">Last 7 Days</option>
                <option value="14">Last 14 Days</option>
                <option value="30">Last 30 Days</option>
                <option value="60">Last 2 Months</option>
                <option value="custom">Custom</option>
              </select>
            </div>

            {/* Custom Date */}
            {filters.datePreset === "custom" && (
              <>
                <DateInput
                  label="From"
                  value={filters.dateFrom}
                  onChange={(v) =>
                    setFilters({ ...filters, dateFrom: v })
                  }
                />
                <DateInput
                  label="To"
                  value={filters.dateTo}
                  onChange={(v) =>
                    setFilters({ ...filters, dateTo: v })
                  }
                />
              </>
            )}
          </div>

          {/* Generate Button */}
          <div className="flex justify-end">
            <button
              onClick={() =>
                alert(
                  `Generate ${filters.reportType} report (${filters.template.toUpperCase()})
                  Period: ${filters.dateFrom || "auto"} → ${filters.dateTo || "auto"}`
                )
              }
              className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Download size={18} />
              Generate
            </button>
          </div>
        </div>

        {/* Generated Reports */}
        <div className="bg-white rounded-xl shadow border mt-3">
          <div className="px-6 py-4 border-b">
            <h3 className="font-semibold text-lg">Generated Reports</h3>
            <p className="text-sm text-gray-500">
              Previously generated reports
            </p>
          </div>

          <div className="divide-y h-[42vh] overflow-auto small-scrollbar">
            {reports.map((r, i) => (
              <div
                key={i}
                className="flex justify-between items-center px-6 py-4 hover:bg-gray-50"
              >
                <div>
                  <p className="font-medium">{r.name}</p>
                  <p className="text-sm text-gray-500">
                    {r.type} • {r.audience} • {r.date}
                  </p>
                </div>

                <button className="text-blue-600 hover:text-blue-700 flex items-center gap-1">
                  <Download size={16} />
                  {r.format}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>


    </div>
  );
}

/* ---------- Small Components ---------- */

function Select({ label, value, onChange, options }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-lg px-3 py-2 bg-white"
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function DateInput({ label, value, onChange }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">
        {label}
      </label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border rounded-lg px-3 py-2"
      />
    </div>
  );
}
