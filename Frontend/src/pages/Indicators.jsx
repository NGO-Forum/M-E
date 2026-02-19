import { useState, useEffect, useMemo } from "react";
import { BarChart3 } from "lucide-react";
import api from "../api/api";

/* ================= STATUS CONFIG ================= */

const STATUSES = [
  "Achieved",
  "On Track",
  "Mostly On Track",
  "At Risk",
  "Off Track",
  "Not Started",
];

function getStatus(percent) {
  if (percent === 0) return "Not Started";
  if (percent >= 100) return "Achieved";
  if (percent >= 75) return "On Track";
  if (percent >= 60) return "Mostly On Track";
  if (percent >= 40) return "At Risk";
  return "Off Track";
}

function getStatusColor(status) {
  const map = {
    Achieved: "bg-green-100 text-green-700",
    "On Track": "bg-blue-100 text-blue-700",
    "Mostly On Track": "bg-teal-100 text-teal-700",
    "At Risk": "bg-yellow-100 text-yellow-700",
    "Off Track": "bg-red-100 text-red-700",
    "Not Started": "bg-gray-200 text-gray-700",
  };
  return map[status] || "";
}

function getProgressColor(status) {
  const map = {
    Achieved: "bg-green-500",
    "On Track": "bg-blue-500",
    "Mostly On Track": "bg-teal-500",
    "At Risk": "bg-yellow-500",
    "Off Track": "bg-red-500",
    "Not Started": "bg-gray-400",
  };
  return map[status] || "";
}

/* ================= COMPONENT ================= */

export default function Indicators() {
  const [year, setYear] = useState(new Date().getFullYear().toString());
  const [activities, setActivities] = useState([]);
  const [availableYears, setAvailableYears] = useState([]); // State for DB years
  const [loading, setLoading] = useState(false);

  // 1. Fetch years on mount
  useEffect(() => {
    const fetchYears = async () => {
      try {
        const res = await api.get("/indicators-years");
        setAvailableYears(res.data);

        // If current year isn't in DB, default to the latest available year
        if (res.data.length > 0 && !res.data.includes(parseInt(year))) {
          setYear(res.data[0].toString());
        }
      } catch (err) {
        console.error("Error fetching years:", err);
      }
    };
    fetchYears();
  }, []);

  // 2. Fetch indicators whenever the selected year changes
  useEffect(() => {
    fetchIndicators();
  }, [year]);

  const fetchIndicators = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/indicators/${year}`);
      setActivities(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      console.error("Failed to load indicators:", err);
      setActivities([]);
    } finally {
      setLoading(false);
    }
  };

  /* ================= BUILD INDICATORS ================= */
  const indicators = useMemo(() => {
    return activities.map((activity) => {
      const planned =
        activity.yearly_targets?.length > 0
          ? Number(activity.yearly_targets[0].target)
          : 0;

      const achieved = activity.progress_reports?.length || 0;

      const percent = planned === 0 ? 0 : Math.round((achieved / planned) * 100);
      const status = getStatus(percent);

      return {
        id: activity.id,
        code: activity.project?.project_code || "-",
        activity: activity.activity_code || "-",
        program: activity.program?.name || "-",
        target: planned,
        achieved,
        percent,
        status,
      };
    });
  }, [activities]);

  /* ================= KPI COUNTS ================= */
  const statusCounts = useMemo(() => {
    return STATUSES.reduce((acc, status) => {
      acc[status] = indicators.filter((i) => i.status === status).length;
      return acc;
    }, {});
  }, [indicators]);

  /* ================= RENDER ================= */
  return (
    <div className="space-y-4">

      {/* HEADER */}
      <div className="bg-white p-6 rounded-xl shadow border flex justify-between items-center">
        <div>
          <h2 className="text-3xl text-green-600 font-bold flex items-center gap-2">
            <BarChart3 size={22} />
            Indicators
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            Comparison of planned vs achieved outputs
          </p>
        </div>

        <select
          value={year}
          onChange={(e) => setYear(e.target.value)}
          className="border px-3 py-2 rounded-lg bg-white focus:ring-2 focus:ring-green-500"
        >
          {availableYears.length > 0 ? (
            availableYears.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))
          ) : (
            <option value={year}>{year}</option> // Fallback
          )}
        </select>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-1 bg-white p-6 rounded-xl shadow border sm:grid-cols-2 lg:grid-cols-7 gap-4">
        <SummaryCard
          label="Total Indicators"
          value={indicators.length}
          color="bg-blue-50 text-blue-700"
        />

        {STATUSES.map((status) => (
          <SummaryCard
            key={status}
            label={status}
            value={statusCounts[status] || 0}
            color={`${getStatusColor(status)} bg-opacity-20`}
          />
        ))}
      </div>

      {/* TABLE */}
      <div className="bg-white rounded-xl shadow border overflow-hidden">
        <div className="px-6 py-4 border-b">
          <h3 className="font-semibold text-lg">
            Indicator Performance ({year})
          </h3>
        </div>

        <div className="p-4 overflow-x-auto h-[48vh] small-scrollbar">
          {loading ? (
            <div className="text-center py-10 text-gray-500">
              Loading indicators...
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-green-600 text-white">
                <tr>
                  <th className="px-4 py-3 text-left">Project Code</th>
                  <th className="px-4 py-3 text-left">Activity Code</th>
                  <th className="px-4 py-3 text-left">Program</th>
                  <th className="px-4 py-3 text-center">Planned</th>
                  <th className="px-4 py-3 text-center">Achieved</th>
                  <th className="px-4 py-3 text-left">Progress</th>
                  <th className="px-4 py-3 text-center">Status</th>
                </tr>
              </thead>

              <tbody>
                {indicators.map((row) => (
                  <tr key={row.id} className="border-t hover:bg-green-50">
                    <td className="px-4 py-3">{row.code}</td>
                    <td className="px-4 py-3">{row.activity}</td>
                    <td className="px-4 py-3">{row.program}</td>
                    <td className="px-4 py-3 text-center font-semibold">{row.target}</td>
                    <td className="px-4 py-3 text-center font-semibold">{row.achieved}</td>

                    <td className="px-4 py-3 min-w-[160px]">
                      <div className="flex justify-between text-xs mb-1">
                        <span>{row.percent}%</span>
                        <span>{row.achieved}/{row.target}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${getProgressColor(row.status)}`}
                          style={{ width: `${Math.min(row.percent, 100)}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-4 py-3 text-center">
                      <span className={`px-2 py-1 text-xs rounded-full font-medium ${getStatusColor(row.status)}`}>
                        {row.status}
                      </span>
                    </td>

                  </tr>
                ))}
              </tbody>

            </table>
          )}
        </div>
      </div>

    </div>
  );
}

/* ================= KPI CARD ================= */
function SummaryCard({ label, value, color }) {
  return (
    <div className={`p-4 rounded-xl border ${color}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-3xl font-bold mt-1">{value}</p>
    </div>
  );
}