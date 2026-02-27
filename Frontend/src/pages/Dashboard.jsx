import { useEffect, useMemo, useState } from "react";
import StatCard from "../components/StatCard";
import BarProgress from "../components/charts/BarProgress";
import PieStatus from "../components/charts/PieStatus";

import StrategicPillars from "../components/StrategicPillars";
import SummaryBox from "../components/SummaryBox";

import api from "../api/api"; // ✅ your axios instance

import {
  Users,
  FolderOpen,
  ClipboardList,
  Activity,
  CheckCircle,
  Loader,
} from "lucide-react";

export default function Dashboard() {
  const [year, setYear] = useState("");
  const [years, setYears] = useState([]);
  const [view, setView] = useState("me"); // me | strategic

  const [me, setMe] = useState(null);
  const [strategic, setStrategic] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load M&E dashboard (real data)
  const fetchMe = async (y) => {
    const res = await api.get("/dashboard/me", { params: { year: y } });
    return res.data;
  };

  // Load strategic dashboard (real data later)
  const fetchStrategic = async () => {
    const res = await api.get("/dashboard/strategic");
    return res.data;
  };

  useEffect(() => {
    let mounted = true;

    api.get("/dashboard/years")
      .then((res) => {
        if (!mounted) return;
        const list = res.data || [];
        setYears(list);

        // set default year to latest
        if (list.length) setYear(String(list[0]));
      })
      .catch(console.error);

    return () => { mounted = false; };
  }, []);


  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        setLoading(true);
        setError("");

        if (view === "me") {
          if (!year) {          // ✅ wait until year selected
            setLoading(false);
            return;
          }

          const data = await fetchMe(year);
          if (mounted) setMe(data);
        } else {
          const data = await fetchStrategic();
          if (mounted) setStrategic(data);
        }
      } catch (e) {
        if (!mounted) return;
        const msg =
          e?.response?.data?.message ||
          e?.response?.data?.error ||
          e?.message ||
          "Failed to load dashboard data";
        setError(msg);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [year, view]);

  const completionRate = useMemo(() => {
    if (!me?.totalActivities) return 0;
    return Math.round((me.completed / me.totalActivities) * 100);
  }, [me]);

  return (
    <div>
      {/* ================= HEADER ================= */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-4 bg-white p-6 rounded-xl shadow border">
        <h2 className="text-2xl font-bold text-green-700">
          Monitoring & Evaluation Dashboard
        </h2>

        <div className="flex gap-3">
          {/* View Toggle */}
          <div className="flex border rounded-lg overflow-hidden">
            <button
              onClick={() => setView("me")}
              className={`px-4 py-2 text-sm ${view === "me" ? "bg-blue-600 text-white" : "bg-white"
                }`}
            >
              M&E View
            </button>

            <button
              onClick={() => setView("strategic")}
              className={`px-4 py-2 text-sm ${view === "strategic" ? "bg-blue-600 text-white" : "bg-white"
                }`}
            >
              Strategic View
            </button>
          </div>

          {/* Year Selector (only M&E uses year) */}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="border px-3 py-2 rounded-lg bg-white"
            disabled={view !== "me"}
          >
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading / Error */}
      {loading && (
        <div className="bg-white p-4 rounded-lg shadow border mb-4">
          Loading data...
        </div>
      )}

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg border mb-4">
          {error}
        </div>
      )}

      <div className="space-y-4 h-[80vh] overflow-auto small-scrollbar">
        {/* ================================================= */}
        {/* ================= M&E VIEW ===================== */}
        {/* ================================================= */}
        {view === "me" && me && (
          <>
            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
              <StatCard
                title="Donors"
                value={me.totalDonors}
                subtitle="Active partners"
                color="border-purple-400"
                icon={Users}
              />

              <StatCard
                title="Projects"
                value={me.totalProjects}
                subtitle="Ongoing projects"
                color="border-indigo-400"
                icon={FolderOpen}
              />

              <StatCard
                title="Total Activities"
                value={me.totalActivities}
                subtitle={`For ${year}`}
                color="border-cyan-400"
                icon={ClipboardList}
              />

              <StatCard
                title="Total Reports"
                value={me.totalReports}
                subtitle={`In ${year}`}
                color="border-blue-400"
                icon={Activity}
              />

              <StatCard
                title="Activity Completed"
                value={me.completed}
                subtitle={`${completionRate}% achieved`}
                color="border-green-400"
                icon={CheckCircle}
              />

              <StatCard
                title="Activity In Progress"
                value={me.inProgress}
                subtitle="Ongoing"
                color="border-yellow-400"
                icon={Loader}
              />
            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold mb-4">Monthly Completion Trend</h3>
                <BarProgress data={me.monthlyProgress || []} />
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold mb-4">
                  Activity Status Distribution
                </h3>

                <PieStatus
                  completed={me.completed}
                  inProgress={me.inProgress}
                  planed={me.planed}
                />
              </div>
            </div>
          </>
        )}

        {/* ================================================= */}
        {/* ================= STRATEGIC VIEW =============== */}
        {/* ================================================= */}
        {view === "strategic" && strategic && (
          <>
            {/* STRATEGIC PILLARS */}
            <StrategicPillars pillars={strategic.pillars || []} />

            {/* PROJECT SUMMARY */}
            <div>
              <h3 className="text-xl font-semibold mb-4">
                Project Summary Dashboard
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <SummaryBox
                  title="Activities"
                  items={[
                    { label: "Total", value: strategic.activities?.total ?? 0, color: "text-blue-600" },
                    { label: "Completed", value: strategic.activities?.completed ?? 0, color: "text-green-600" },
                    { label: "In Progress", value: strategic.activities?.inProgress ?? 0, color: "text-yellow-500" },
                    { label: "Delayed", value: strategic.activities?.delayed ?? 0, color: "text-red-600" },
                  ]}
                />

                <SummaryBox
                  title="Indicators"
                  items={[
                    { label: "Total", value: strategic.indicators?.total ?? 0, color: "text-blue-600" },
                    { label: "Achieved", value: strategic.indicators?.achieved ?? 0, color: "text-green-600" },
                    { label: "On Track", value: strategic.indicators?.onTrack ?? 0, color: "text-yellow-500" },
                    { label: "Off Track", value: strategic.indicators?.offTrack ?? 0, color: "text-red-600" },
                  ]}
                />

                <SummaryBox
                  title="Beneficiaries"
                  items={[
                    { label: "Target", value: strategic.beneficiaries?.target ?? 0, color: "text-blue-600" },
                    { label: "Reached", value: strategic.beneficiaries?.reached ?? 0, color: "text-green-600" },
                    { label: "Female", value: strategic.beneficiaries?.female ?? 0, color: "text-purple-600" },
                    { label: "Youth", value: strategic.beneficiaries?.youth ?? 0, color: "text-indigo-600" },
                  ]}
                />

                <SummaryBox
                  title="Data Quality (%)"
                  items={[
                    { label: "Complete", value: strategic.dataQuality?.complete ?? 0, color: "text-green-600" },
                    { label: "Timely", value: strategic.dataQuality?.timely ?? 0, color: "text-blue-600" },
                    { label: "Verified", value: strategic.dataQuality?.verified ?? 0, color: "text-purple-600" },
                  ]}
                />
              </div>
            </div>
          </>
        )}

        {/* Empty state */}
        {!loading && !error && view === "me" && !me && (
          <div className="bg-white p-6 rounded-lg shadow border">
            No M&E data.
          </div>
        )}

        {!loading && !error && view === "strategic" && !strategic && (
          <div className="bg-white p-6 rounded-lg shadow border">
            No strategic data.
          </div>
        )}
      </div>
    </div>
  );
}