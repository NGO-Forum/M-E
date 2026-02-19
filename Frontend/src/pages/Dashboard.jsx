import { useState } from "react";
import StatCard from "../components/StatCard";
import BarProgress from "../components/charts/BarProgress";
import PieStatus from "../components/charts/PieStatus";
import { meData } from "../data/meData";

import StrategicPillars from "../components/StrategicPillars";
import SummaryBox from "../components/SummaryBox";
import { strategicDashboardData } from "../data/strategicDashboardData";
import {
  Users,
  FolderOpen,
  ClipboardList,
  Activity,
  CheckCircle,
  Loader
} from "lucide-react";

export default function Dashboard() {

  const [year, setYear] = useState("2024");
  const [view, setView] = useState("me"); // me | strategic

  const data = meData[year];
  const d = strategicDashboardData;

  const completionRate = Math.round(
    (data.completed / data.totalActivities) * 100
  );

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
              className={`px-4 py-2 text-sm ${view === "me"
                ? "bg-blue-600 text-white"
                : "bg-white"
                }`}
            >
              M&E View
            </button>

            <button
              onClick={() => setView("strategic")}
              className={`px-4 py-2 text-sm ${view === "strategic"
                ? "bg-blue-600 text-white"
                : "bg-white"
                }`}
            >
              Strategic View
            </button>
          </div>

          {/* Year Selector */}
          <select
            value={year}
            onChange={(e) => setYear(e.target.value)}
            className="border px-3 py-2 rounded-lg bg-white"
          >
            <option value="2024">2024</option>
            <option value="2025">2025</option>
          </select>

        </div>
      </div>

      <div className="space-y-4 h-[80vh] overflow-auto small-scrollbar">
        {/* ================================================= */}
        {/* ================= M&E VIEW ===================== */}
        {/* ================================================= */}

        {view === "me" && (
          <>

            {/* KPI CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-6 gap-4">

              <StatCard
                title="Donors"
                value={data.totalDonors}
                subtitle="Active partners"
                color="border-purple-400"
                icon={Users}
              />

              <StatCard
                title="Projects"
                value={data.totalProjects}
                subtitle="Ongoing projects"
                color="border-indigo-400"
                icon={FolderOpen}
              />

              <StatCard
                title="Total Activities"
                value={data.totalActivities}
                subtitle={`For ${year}`}
                color="border-cyan-400"
                icon={ClipboardList}
              />

              <StatCard
                title="Total Reports"
                value={data.totalReports}
                subtitle={`Planned in ${year}`}
                color="border-blue-400"
                icon={Activity}
              />

              <StatCard
                title="Completed"
                value={data.completed}
                subtitle={`${completionRate}% achieved`}
                color="border-green-400"
                icon={CheckCircle}
              />

              <StatCard
                title="In Progress"
                value={data.inProgress}
                subtitle="Ongoing"
                color="border-yellow-400"
                icon={Loader}
              />

            </div>

            {/* CHARTS */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold mb-4">
                  Monthly Completion Trend
                </h3>

                <BarProgress data={data.monthlyProgress} />
              </div>

              <div className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold mb-4">
                  Activity Status Distribution
                </h3>

                <PieStatus
                  completed={data.completed}
                  inProgress={data.inProgress}
                  delayed={data.delayed}
                />
              </div>

            </div>

          </>
        )}

        {/* ================================================= */}
        {/* ================= STRATEGIC VIEW =============== */}
        {/* ================================================= */}

        {view === "strategic" && (
          <>

            {/* STRATEGIC HEADER */}
            <div className="bg-white p-6 rounded-xl shadow">
              <h2 className="text-2xl font-bold text-green-700">
                Strategic Dashboard
              </h2>

              <p className="text-sm text-gray-500">
                Time Frame: Q1 2024 – Q4 2025
              </p>
            </div>

            {/* STRATEGIC PILLARS */}
            <StrategicPillars pillars={d.pillars} />

            {/* PROJECT SUMMARY */}
            <div>

              <h3 className="text-xl font-semibold mb-4">
                Project Summary Dashboard
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                <SummaryBox
                  title="Activities"
                  items={[
                    { label: "Total", value: d.activities.total, color: "text-blue-600" },
                    { label: "Completed", value: d.activities.completed, color: "text-green-600" },
                    { label: "In Progress", value: d.activities.inProgress, color: "text-yellow-500" },
                    { label: "Delayed", value: d.activities.delayed, color: "text-red-600" },
                  ]}
                />

                <SummaryBox
                  title="Indicators"
                  items={[
                    { label: "Total", value: d.indicators.total, color: "text-blue-600" },
                    { label: "Achieved", value: d.indicators.achieved, color: "text-green-600" },
                    { label: "On Track", value: d.indicators.onTrack, color: "text-yellow-500" },
                    { label: "Off Track", value: d.indicators.offTrack, color: "text-red-600" },
                  ]}
                />

                <SummaryBox
                  title="Beneficiaries"
                  items={[
                    { label: "Target", value: d.beneficiaries.target, color: "text-blue-600" },
                    { label: "Reached", value: d.beneficiaries.reached, color: "text-green-600" },
                    { label: "Female", value: d.beneficiaries.female, color: "text-purple-600" },
                    { label: "Youth", value: d.beneficiaries.youth, color: "text-indigo-600" },
                  ]}
                />

                <SummaryBox
                  title="Data Quality (%)"
                  items={[
                    { label: "Complete", value: d.dataQuality.complete, color: "text-green-600" },
                    { label: "Timely", value: d.dataQuality.timely, color: "text-blue-600" },
                    { label: "Verified", value: d.dataQuality.verified, color: "text-purple-600" },
                  ]}
                />

              </div>

            </div>

          </>
        )}

      </div>


    </div>
  );
}
