import React from "react";
import {
  Users,
  User,
  UserPlus,
  Accessibility,
  Globe,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import api from "../api/api";

export default function Beneficiaries() {
  const [data, setData] = React.useState(null);
  const [year, setYear] = React.useState("");
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState("");

  const [program, setProgram] = React.useState("");
  const [donor, setDonor] = React.useState("");
  const [programs, setPrograms] = React.useState([]);
  const [donors, setDonors] = React.useState([]);

  React.useEffect(() => {
    api.get("/programs").then(res => setPrograms(res.data));
    api.get("/donors").then(res => setDonors(res.data));
  }, []);


  const load = React.useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const res = await api.get("/reports/beneficiaries", {
        params: {
          year: year || undefined,
          program_id: program || undefined,
          donor_code: donor || undefined,
        },
      });

      setData(res.data);
    } catch (e) {
      const msg =
        e?.response?.data?.message ||
        (typeof e?.response?.data === "string" ? e.response.data : null) ||
        e?.message ||
        "Failed to load";
      setError(typeof msg === "string" ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  }, [year, program, donor]); // ✅ include dependencies


  React.useEffect(() => {
    load();
  }, [load]);

  const summary = data?.summary ?? {
    total: 0,
    male: 0,
    female: 0,

    // community/identity groups
    lgbtqia: 0,
    indigenous: 0,
    pwd: 0,

    // institutional participants (needed for total)
    organizations: 0,
    ministries: 0,
    communities: 0,
    governments: 0,
    institutional_other: 0,

  };

  const institutionalTotal =
    Number(summary.organizations ?? 0) +
    Number(summary.ministries ?? 0) +
    Number(summary.communities ?? 0) +
    Number(summary.governments ?? 0) +
    Number(summary.institutional_other ?? 0);



  const rows = data?.rows ?? [];

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="bg-white border rounded-2xl shadow-sm">
        <div className="p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-green-50 flex items-center justify-center">
                <Users className="text-green-700" size={20} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-green-700">
                  Beneficiaries
                </h2>
                <p className="text-sm text-gray-500">
                  Gender & inclusion disaggregated attendance (from progress
                  reports)
                </p>
              </div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col lg:flex-row gap-4 lg:items-end">

            {/* Program Select */}
            <div className="w-full lg:w-56">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Program
              </label>
              <select
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                className="w-full rounded-xl border bg-white px-3 py-2 text-sm"
              >
                <option value="">All Programs</option>
                {programs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

            </div>

            {/* Donor Select */}
            <div className="w-full lg:w-56">
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Donor
              </label>
              <select
                value={donor}
                onChange={(e) => setDonor(e.target.value)}
                className="w-full rounded-xl border bg-white px-3 py-2 text-sm"
              >
                <option value="">All Donors</option>
                {donors.map((d) => (
                  <option key={d.donor_code} value={d.donor_code}>
                    {d.donor_code}
                  </option>
                ))}
              </select>

            </div>

            {/* Apply Button */}
            <button
              onClick={load}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
            >
              <RefreshCw size={16} />
              Apply
            </button>

            {/* Clear */}
            <button
              onClick={() => {
                setProgram("");
                setDonor("");
                setYear("");
              }}
              className="rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Clear
            </button>

          </div>

        </div>
      </div>

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-12 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
          <div className="lg:col-span-12 bg-white border rounded-2xl shadow-sm">
            <div className="p-6">
              <div className="h-4 w-48 bg-gray-100 rounded mb-2" />
              <div className="h-3 w-72 bg-gray-100 rounded" />
              <div className="mt-6 space-y-3">
                {Array.from({ length: 7 }).map((_, i) => (
                  <div key={i} className="h-10 w-full bg-gray-100 rounded-xl" />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div className="bg-white border rounded-2xl shadow-sm p-6">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-xl bg-red-50 flex items-center justify-center">
              <AlertTriangle className="text-red-600" size={20} />
            </div>
            <div className="flex-1">
              <p className="font-semibold text-gray-900">Couldn’t load data</p>
              <p className="text-sm text-red-600 mt-1 whitespace-pre-wrap">
                {error}
              </p>
              <button
                onClick={() => load(year)}
                className="mt-4 inline-flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-2 text-sm font-semibold text-white hover:bg-black"
              >
                <RefreshCw size={16} />
                Try again
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Content */}
      {!loading && !error && (
        <>
          {/* KPI Cards */}
          {/* KPI Cards (extended) */}
          <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">
            {/* Gender */}
            <StatCard label="Total" value={summary.total} icon={Users} accent="text-blue-700" chip="bg-blue-50 text-blue-700" />
            <StatCard label="Male" value={summary.male} icon={User} accent="text-green-700" chip="bg-green-50 text-green-700" />
            <StatCard label="Female" value={summary.female} icon={UserPlus} accent="text-pink-700" chip="bg-pink-50 text-pink-700" />

            {/* Community / Identity Groups */}
            <StatCard label="Indigenous" value={summary.indigenous} icon={Globe} accent="text-red-700" chip="bg-red-50 text-red-700" />
            <StatCard label="PWD" value={summary.pwd} icon={Accessibility} accent="text-yellow-700" chip="bg-yellow-50 text-yellow-700" />

            <StatCard
              label="Institutional"
              value={institutionalTotal}
              icon={Users}
              accent="text-indigo-700"
              chip="bg-indigo-50 text-indigo-700"
            />

          </div>


          {/* Table */}
          <div className="bg-white border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2 border-b">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  Beneficiaries by Activity
                </h3>
                <p className="text-sm text-gray-500">
                  Aggregated from all progress reports
                  {year ? ` in ${year}` : ""}
                </p>
              </div>

              <div className="text-sm text-gray-600">
                Rows: <span className="font-semibold">{rows.length}</span>
              </div>
            </div>

            {rows.length === 0 ? (
              <EmptyState year={year} onClear={() => { setYear(""); load(""); }} />
            ) : (
              <div className="overflow-x-auto h-[42vh] small-scrollbar">
                <table className="min-w-full text-sm">
                  <thead className="sticky top-0 z-10 bg-white/90 backdrop-blur border-b">
                    <tr className="text-xs uppercase tracking-wide bg-green-700 text-white">
                      <th className="px-6 py-3 text-left">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">Activity</span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
                            Code
                          </span>
                        </div>
                      </th>

                      <ThNum label="Male" />
                      <ThNum label="Female" />
                      <ThNum label="Other" />
                      <ThNum label="PWD" />
                      <ThNum label="IP" />
                      <th className="px-6 py-3 text-right font-semibold text-white">
                        Total
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-gray-100">
                    {rows.map((row, idx) => (
                      <tr
                        key={row.activity_id ?? row.activity}
                        className={[
                          idx % 2 === 0 ? "bg-white" : "bg-gray-50/50",
                          "hover:bg-green-50/60 transition-colors",
                        ].join(" ")}
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="font-semibold text-gray-900">
                                {row.activity}
                              </div>
                              <div className="text-xs text-gray-500 mt-0.5">
                                Activity ID: {row.activity_id ?? "-"}
                              </div>
                            </div>

                            {/* Optional right-side badge */}
                            <span className="shrink-0 text-[10px] px-2 py-1 rounded-full bg-green-50 text-green-700 border border-green-100">
                              Activity
                            </span>
                          </div>
                        </td>

                        <TdNum>{row.male}</TdNum>
                        <TdNum>{row.female}</TdNum>
                        <TdNum>{row.other}</TdNum>
                        <TdNum>{row.pwd}</TdNum>
                        <TdNum>{row.ip}</TdNum>

                        <td className="px-6 py-4 text-right font-bold text-blue-700">
                          {formatNumber(row.total)}
                        </td>
                      </tr>
                    ))}
                  </tbody>

                  <tfoot>
                    <tr className="bg-blue-700 text-white">
                      <td className="px-6 py-4 font-semibold">
                        Grand Total
                      </td>

                      <TdNumFooter>{summary.male}</TdNumFooter>
                      <TdNumFooter>{summary.female}</TdNumFooter>
                      <TdNumFooter>{summary.other}</TdNumFooter>
                      <TdNumFooter>{summary.pwd}</TdNumFooter>
                      <TdNumFooter>{summary.ip}</TdNumFooter>

                      <td className="px-6 py-4 text-right font-extrabold">
                        {formatNumber(summary.total)}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

            )}
          </div>
        </>
      )}
    </div>
  );
}

/* ---------- UI Helpers ---------- */

function StatCard({ label, value, icon: Icon, accent, chip }) {
  return (
    <div className="bg-white border rounded-2xl shadow-sm p-4">
      <div className="flex items-center justify-between">
        <div className={`inline-flex items-center gap-2 rounded-xl px-3 py-1 text-xs font-semibold ${chip}`}>
          <Icon size={14} />
          {label}
        </div>

        <div className={`h-10 w-10 rounded-2xl bg-gray-50 flex items-center justify-center ${accent}`}>
          <Icon size={18} />
        </div>
      </div>

      <div className="mt-3">
        <div className={`text-3xl font-extrabold ${accent}`}>
          {formatNumber(value)}
        </div>
        <div className="text-xs text-gray-500 mt-1">Beneficiaries</div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white border rounded-2xl shadow-sm p-4">
      <div className="flex items-center justify-between">
        <div className="h-6 w-20 bg-gray-100 rounded-xl" />
        <div className="h-10 w-10 bg-gray-100 rounded-2xl" />
      </div>
      <div className="mt-3">
        <div className="h-9 w-24 bg-gray-100 rounded-xl" />
        <div className="h-3 w-20 bg-gray-100 rounded mt-2" />
      </div>
    </div>
  );
}

function EmptyState({ year, onClear }) {
  return (
    <div className="p-10 text-center">
      <div className="mx-auto h-12 w-12 rounded-2xl bg-gray-100 flex items-center justify-center text-gray-600">
        <Users size={22} />
      </div>
      <h4 className="mt-4 text-lg font-semibold text-gray-900">No data found</h4>
      <p className="mt-1 text-sm text-gray-500">
        {year
          ? `No beneficiaries were recorded for year ${year}. Try another year or clear the filter.`
          : "No beneficiaries were recorded yet. Add progress reports with attendance to see results."}
      </p>
      {year && (
        <button
          onClick={onClear}
          className="mt-5 rounded-xl border bg-white px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Clear year filter
        </button>
      )}
    </div>
  );
}


function ThNum({ label }) {
  return (
    <th className="px-6 py-3 text-right font-semibold text-white">
      <span className="inline-flex items-center gap-2">
        <span>{label}</span>
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 text-gray-600">
          #
        </span>
      </span>
    </th>
  );
}

function TdNum({ children }) {
  return (
    <td className="px-6 py-4 text-right text-gray-700 tabular-nums">
      {formatNumber(children)}
    </td>
  );
}

function TdNumFooter({ children }) {
  return (
    <td className="px-6 py-4 text-right font-semibold tabular-nums">
      {formatNumber(children)}
    </td>
  );
}

// Reuse your existing formatNumber or use this:
function formatNumber(n) {
  const num = Number(n ?? 0);
  return Number.isFinite(num) ? num.toLocaleString() : "0";
}

