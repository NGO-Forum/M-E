import { X } from "lucide-react";

export default function PlanningView({ activity, onClose }) {
    if (!activity) return null;

    // ✅ Normalize backend data (VERY IMPORTANT)
    const donors = activity.donors ?? [];
    const targets = activity.targets ?? [];
    const yearlyTargets =
        activity.yearlyTargets ?? activity.yearly_targets ?? [];

    const formatDate = (d) => {
        if (!d) return "-";
        return new Date(d).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white w-full max-w-2xl rounded-2xl shadow-xl ">

                {/* HEADER */}
                <div className="flex justify-between items-center px-6 py-4 border-b">
                    <h3 className="text-2xl font-semibold text-green-700">
                        Activity Detail
                    </h3>
                    <button onClick={onClose}>
                        <X size={22} />
                    </button>
                </div>

                {/* BODY */}
                <div className="p-6 space-y-6 max-h-[80vh] overflow-auto small-scrollbar">

                    {/* BASIC INFO */}
                    <Section title="Basic Information">
                        <Grid>
                            <Field label="Program" value={activity.program?.name} />
                            <Field label="Project Code" value={activity.project?.project_code} />
                            <Field label="Activity Code" value={activity.activity_code} />
                            <Field label="Budget Code" value={activity.budget_code} />
                        </Grid>

                        <Field
                            label="Activity Description"
                            value={activity.project_goal}
                            full
                        />
                    </Section>

                    {/* SCHEDULE */}
                    <Section title="Schedule & Component">
                        <Grid>
                            <Field label="Start Date" value={formatDate(activity.start_date)} />
                            <Field label="End Date" value={formatDate(activity.end_date)} />
                            <Field label="Component" value={activity.component} />
                            <Field label="Status" value={activity.status ?? "Planned"} />
                        </Grid>
                    </Section>

                    {/* DONORS */}
                    <Section title="Donor Information">
                        {donors.length ? (
                            <div className="space-y-2">
                                {donors.map((d, i) => (
                                    <div
                                        key={i}
                                        className="flex justify-between bg-gray-50 border rounded-lg px-4 py-2"
                                    >
                                        <span className="font-medium">
                                            {d.donor_code ?? d.code ?? "-"}
                                        </span>
                                        <span className="text-green-700 font-semibold">
                                            ${Number(d.amount ?? 0).toLocaleString()}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <Empty />
                        )}
                    </Section>

                    {/* TARGETS */}
                    <Section title="Total Targets / Outputs">
                        {targets.length ? (
                            <ul className="list-disc pl-6 space-y-1">
                                {targets.map((t, i) => (
                                    <li key={i} className="text-gray-700">
                                        {t.description}
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <Empty />
                        )}
                    </Section>

                    {/* YEARLY TARGETS */}
                    <Section title="Yearly Targets">
                        {yearlyTargets.length ? (
                            <table className="w-full text-sm border rounded-lg overflow-hidden">
                                <thead className="bg-gray-100">
                                    <tr>
                                        <th className="px-4 py-2 text-left">Year</th>
                                        <th className="px-4 py-2 text-right">Target</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {yearlyTargets.map((y, i) => (
                                        <tr key={i} className="border-t">
                                            <td className="px-4 py-2">{y.year}</td>
                                            <td className="px-4 py-2 text-right">{y.target}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <Empty />
                        )}
                    </Section>

                    {/* FOOTER */}
                    <div className="flex justify-end pt-4 border-t">
                        <button
                            onClick={onClose}
                            className="px-6 py-2 text-white bg-orange-300 hover:bg-orange-400 rounded-lg"
                        >
                            Close
                        </button>
                    </div>

                </div>
            </div>
        </div>
    );
}

/* =========================
   REUSABLE UI COMPONENTS
========================= */

function Section({ title, children }) {
    return (
        <div className="space-y-3">
            <h4 className="text-lg font-semibold text-gray-800">{title}</h4>
            <div className="bg-white border rounded-xl p-4 space-y-4">
                {children}
            </div>
        </div>
    );
}

function Grid({ children }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {children}
        </div>
    );
}

function Field({ label, value, full = false }) {
    return (
        <div className={full ? "md:col-span-2" : ""}>
            <label className="text-sm text-gray-500">{label}</label>
            <div className="mt-1 px-3 py-2 border rounded-lg bg-gray-50 font-medium text-gray-800">
                {value || "-"}
            </div>
        </div>
    );
}

function Empty() {
    return (
        <div className="text-sm text-gray-400 italic">
            No data available
        </div>
    );
}
