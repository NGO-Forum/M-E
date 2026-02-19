import { X } from "lucide-react";

export default function ImpactViewDetail({ report, onClose }) {
  if (!report) return null;

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatus = (progress) => {
    if (progress >= 80) return { label: "On Track", color: "green" };
    if (progress >= 50) return { label: "Moderate", color: "yellow" };
    return { label: "Critical", color: "red" };
  };

  const renderProgress = (item) => {
    const progress = item.progress ?? 0;
    const status = getStatus(progress);

    const barColor =
      status.color === "green"
        ? "bg-green-500"
        : status.color === "yellow"
          ? "bg-yellow-500"
          : "bg-red-500";

    const badgeColor =
      status.color === "green"
        ? "bg-green-100 text-green-700"
        : status.color === "yellow"
          ? "bg-yellow-100 text-yellow-700"
          : "bg-red-100 text-red-700";

    return (
      <div className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300">

        {/* Top */}
        <div className="flex justify-between items-start mb-3">
          <div>
            <h5 className="font-semibold text-gray-800">
              {item.name}
            </h5>
            <p className="text-xs text-gray-500">
              Year: {item.year || "-"}
            </p>
          </div>

          <div className="text-right">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${badgeColor}`}>
              {status.label}
            </span>
            <div className="text-lg font-bold text-gray-800 mt-1">
              {progress}%
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
          <div
            className={`${barColor} h-3 transition-all duration-700`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Bottom Info */}
        <div className="mt-3 text-xs text-gray-500 flex justify-between">
          <span>Reported: {item.reported_value ?? 0}</span>
          <span>Progress: {progress}%</span>
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex justify-center items-center z-50 p-6">

      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl overflow-hidden animate-fadeIn">

        {/* HEADER */}
        <div className="flex justify-between items-center px-8 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white">
          <h3 className="text-2xl font-semibold tracking-wide">
            Impact & Outcome Report
          </h3>

          <button
            onClick={onClose}
            className="hover:bg-white/20 p-2 rounded-full transition"
          >
            <X size={22} />
          </button>
        </div>

        {/* BODY */}
        <div className="p-8 space-y-10 overflow-y-auto max-h-[80vh] small-scrollbar">

          {/* SUMMARY CARD */}
          <div className="bg-gradient-to-br from-green-50 to-white border rounded-2xl p-6 shadow-sm grid grid-cols-2 gap-8">

            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Program</p>
              <p className="text-lg font-semibold text-gray-800">
                {report.program?.name || "-"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Report Date</p>
              <p className="text-lg font-semibold text-gray-800">
                {formatDate(report.report_date)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500 uppercase tracking-wide">Project Code</p>
              <p className="text-lg font-semibold text-gray-800">
                {report.project?.project_code || "-"}
              </p>
            </div>
          </div>

          <div>
            <h4 className="text-xl font-semibold text-gray-800 mb-5 border-b pb-2">
              🎯 Project Title
            </h4>

            <div className="bg-white border rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300" >
              <h5 className="font-semibold text-gray-800">
                {report.project?.project_name || "-"}
              </h5>
            </div>
          </div>

          {/* IMPACT SECTION */}
          <section>
            <h4 className="text-xl font-semibold text-gray-800 mb-5 border-b pb-2">
              🎯 Impact Indicators
            </h4>

            <div className="space-y-5">
              {report.impact_indicators?.length ? (
                report.impact_indicators.map((item) => (
                  <div key={item.id}>{renderProgress(item)}</div>
                ))
              ) : (
                <p className="text-gray-400 text-sm">
                  No impact indicators available
                </p>
              )}
            </div>
          </section>

          {/* OUTCOME SECTION */}
          <section>
            <h4 className="text-xl font-semibold text-gray-800 mb-5 border-b pb-2">
              📈 Outcome Indicators
            </h4>

            <div className="space-y-5">
              {report.outcome_indicators?.length ? (
                report.outcome_indicators.map((item) => (
                  <div key={item.id}>{renderProgress(item)}</div>
                ))
              ) : (
                <p className="text-gray-400 text-sm">
                  No outcome indicators available
                </p>
              )}
            </div>
          </section>

          {/* TARGET DESCRIPTION */}
          <section>
            <h4 className="text-xl font-semibold text-gray-800 mb-5 border-b pb-2">
              📝 Outcome Target Descriptions
            </h4>

            <div className="space-y-4">
              {report.outcome_targets?.length ? (
                report.outcome_targets.map((t) => (
                  <div
                    key={t.id}
                    className="bg-gray-50 border rounded-xl p-5 shadow-sm"
                  >
                    {t.description}
                  </div>
                ))
              ) : (
                <p className="text-gray-400 text-sm">
                  No descriptions available
                </p>
              )}
            </div>
          </section>

        </div>

        {/* FOOTER */}
        <div className="border-t px-8 py-3 flex justify-end bg-gray-50">
          <button
            onClick={onClose}
            className="px-8 py-1 bg-green-600 hover:bg-green-700 text-white rounded-xl shadow transition-all duration-200"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}
