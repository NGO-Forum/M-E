import { useState, useEffect, useMemo } from "react";
import api from "../../api/api";
import { X } from "lucide-react";

export default function ImpactForm({ report, onClose, onSubmit }) {

    const [loading, setLoading] = useState(false);
    const [projects, setProjects] = useState([]);
    const [programs, setPrograms] = useState([]);
    const [impactList, setImpactList] = useState([]);
    const [outcomeList, setOutcomeList] = useState([]);

    const user = JSON.parse(localStorage.getItem("user"));
    const isAdmin = user?.role === "admin";
    const isEdit = !!report;

    const [form, setForm] = useState({
        program: "",
        projectCode: "",
        impactIndicators: [
            { impact_indicator_id: "", name: "", year: "", reported_value: "" }
        ],
        outcomeIndicators: [
            { objective_indicator_id: "", name: "", year: "", reported_value: "" }
        ],
        outcomeTargets: [{ description: "" }]
    });
    ;

    /* ================= LOAD INITIAL DATA ================= */

    useEffect(() => {
        fetchProjects();
        fetchPrograms();
    }, []);

    useEffect(() => {
        if (!isAdmin && user?.program) {
            setForm(prev => ({ ...prev, program: user.program }));
        }
    }, [isAdmin, user]);

    useEffect(() => {
        if (!report) return;

        setForm({
            program: report.program?.name || "",
            projectCode: report.project?.project_code || "",
            impactIndicators:
                report.impact_indicators?.map(i => ({
                    name: i.name,
                    year: i.year, 
                    reported_value: i.reported_value
                })) || [
                    { name: "", year: "", reported_value: "" }
                ],
            outcomeIndicators:
                report.outcome_indicators?.map(i => ({
                    name: i.name,
                    year: i.year, 
                    reported_value: i.reported_value
                })) || [
                    { name: "", year: "", reported_value: "" }
                ],
            outcomeTargets:
                report.outcome_targets?.length
                    ? report.outcome_targets
                    : [{ description: "" }]
        });

    }, [report]);


    const fetchProjects = async () => {
        const res = await api.get("/projects");
        setProjects(res.data);
    };

    const fetchPrograms = async () => {
        const res = await api.get("/programs");
        setPrograms(res.data);
    };

    const impactYears = useMemo(() => {
        return [
            ...new Set(
                impactList
                    .map(ind => ind.target_year)
                    .filter(Boolean)
            )
        ];
    }, [impactList]);

    const outcomeYears = useMemo(() => {
        return [
            ...new Set(
                outcomeList
                    .map(ind => ind.target_year)
                    .filter(Boolean)
            )
        ];
    }, [outcomeList]);

    /* When project changes, load indicators */
    useEffect(() => {
        if (!form.projectCode) return;

        loadIndicators(form.projectCode);
    }, [form.projectCode]);

    const loadIndicators = async (projectCode) => {
        try {
            const res = await api.get(`/projects/${projectCode}/indicators`);

            console.log("API RESPONSE:", res.data);

            setImpactList(res.data.impact || []);
            setOutcomeList(res.data.outcome || []);

        } catch (err) {
            console.error("Failed to load indicators", err);
            setImpactList([]);
            setOutcomeList([]);
        }
    };



    /* ================= PROGRESS ================= */

    const calculateProgress = (reported, target) => {
        const value = Number(reported);

        if (!target || target <= 0 || !value) return 0;

        return Math.min(100, Math.round((value / target) * 100));
    };


    /* ================= CHANGE HANDLERS ================= */

    const handleChange = (e) => {
        setForm(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const updateImpact = (i, field, value) => {
        const list = [...form.impactIndicators];
        list[i][field] = value;
        setForm(prev => ({ ...prev, impactIndicators: list }));
    };

    const updateOutcome = (i, field, value) => {
        const list = [...form.outcomeIndicators];
        list[i][field] = value;
        setForm(prev => ({ ...prev, outcomeIndicators: list }));
    };

    const updateOutcomeTarget = (i, value) => {
        const list = [...form.outcomeTargets];
        list[i].description = value;
        setForm(prev => ({ ...prev, outcomeTargets: list }));
    };

    /* ================= ADD / REMOVE ================= */

    const addImpact = () => {
        setForm(prev => ({
            ...prev,
            impactIndicators: [
                ...prev.impactIndicators,
                { impact_indicator_id: "", name: "", year: "", reported_value: "" }
            ]
        }));
    };

    const removeImpact = (i) => {
        setForm(prev => ({
            ...prev,
            impactIndicators: prev.impactIndicators.filter((_, x) => x !== i)
        }));
    };

    const addOutcome = () => {
        setForm(prev => ({
            ...prev,
            outcomeIndicators: [
                ...prev.outcomeIndicators,
                { objective_indicator_id: "", name: "", year: "", reported_value: "" }
            ]
        }));
    };

    const removeOutcome = (i) => {
        setForm(prev => ({
            ...prev,
            outcomeIndicators: prev.outcomeIndicators.filter((_, x) => x !== i)
        }));
    };

    const addOutcomeTarget = () => {
        setForm(prev => ({
            ...prev,
            outcomeTargets: [...prev.outcomeTargets, { description: "" }]
        }));
    };

    const removeOutcomeTarget = (i) => {
        setForm(prev => ({
            ...prev,
            outcomeTargets: prev.outcomeTargets.filter((_, x) => x !== i)
        }));
    };

    /* ================= SUBMIT ================= */

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            if (isEdit) {
                await api.put(`/impact-reports/${report.id}`, form);
            } else {
                await api.post("/impact-reports", form);
            }
            onSubmit();
        } catch (err) {
            console.error("FULL ERROR:", err);
            console.error("RESPONSE:", err.response);
            console.error("DATA:", err.response?.data);
            alert(JSON.stringify(err.response?.data));
        } finally {
            setLoading(false);
        }
    };


    /* =====================
       UI
    ====================== */

    return (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">

            <div className="bg-white w-full max-w-4xl rounded-xl">

                {/* HEADER */}
                <div className="flex justify-between p-4 border-b">
                    <h3 className="font-semibold text-xl text-green-600">
                        {isEdit ? "Edit Impact & Outcome" : "Create Impact & Outcome"}
                    </h3>
                    <button onClick={onClose}>
                        <X />
                    </button>
                </div>

                <form
                    onSubmit={handleSubmit}
                    className="p-6 space-y-6 max-h-[88vh] overflow-auto small-scrollbar"
                >

                    {/* PROJECT INFO */}
                    <div className="grid grid-cols-2 gap-5">

                        <Select
                            label="Program Name"
                            name="program"
                            value={form.program}
                            onChange={handleChange}
                            required
                            disabled={!isAdmin}
                        >
                            {isAdmin && (
                                <option value="">Select Program</option>
                            )}

                            {programs.map(program => (
                                <option key={program.id} value={program.name}>
                                    {program.name}
                                </option>
                            ))}
                        </Select>

                        <Select
                            label="Project Code"
                            name="projectCode"
                            value={form.projectCode}
                            onChange={handleChange}
                            required
                        >
                            <option value="">Select Project Code</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.project_code}>
                                    {p.project_code}
                                </option>
                            ))}
                        </Select>

                    </div>

                    {/* IMPACT INDICATORS */}
                    <h3 className="font-semibold text-base">Impact/Goal Indicators Reporting <span className="text-red-500">*</span></h3>

                    {form.impactIndicators.map((row, i) => {

                        const indicator = impactList.find(ind =>
                            ind.target_year?.toString().trim() ===
                            row.year?.toString().trim()
                        );

                        return (
                            <div
                                key={i}
                                className="bg-gray-50 p-4 rounded-xl grid grid-cols-1 gap-4"
                            >

                                <Input
                                    label="Indicator"
                                    value={row.name}
                                    onChange={(e) =>
                                        updateImpact(i, "name", e.target.value)
                                    }
                                />

                                <div className="grid grid-cols-2 gap-6">
                                    <Select
                                        label="Target Year"
                                        value={row.year}
                                        onChange={(e) =>
                                            updateImpact(i, "year", e.target.value)
                                        }
                                    >
                                        <option value="">Select Year</option>
                                        {impactYears.map(year => (
                                            <option key={year} value={year}>
                                                {year}
                                            </option>
                                        ))}
                                    </Select>

                                    {/* Reported Value */}
                                    <Input
                                        label="Reported Value"
                                        type="number"
                                        value={row.reported_value}
                                        onChange={(e) =>
                                            updateImpact(i, "reported_value", e.target.value)
                                        }
                                    />

                                    {/* Progress Preview */}
                                    {row.year && row.name && (
                                        indicator ? (
                                            (() => {
                                                const progress = calculateProgress(
                                                    row.reported_value,
                                                    indicator.target_value
                                                );

                                                const progressColor =
                                                    progress >= 80
                                                        ? "bg-green-500"
                                                        : progress >= 50
                                                            ? "bg-yellow-500"
                                                            : "bg-red-500";

                                                const badgeColor =
                                                    progress >= 80
                                                        ? "text-green-700 bg-green-100"
                                                        : progress >= 50
                                                            ? "text-yellow-700 bg-yellow-100"
                                                            : "text-red-700 bg-red-100";

                                                return (
                                                    <div className="col-span-3 mt-2 bg-white border rounded-lg p-4 shadow-sm">

                                                        {/* Top Row */}
                                                        <div className="flex justify-between items-center mb-2 text-sm">

                                                            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-medium">
                                                                🎯 Target: {indicator.target_value}
                                                            </span>

                                                            <span className={`px-3 py-1 rounded-full font-semibold ${badgeColor}`}>
                                                                {progress}%
                                                            </span>
                                                        </div>

                                                        {/* Progress Bar */}
                                                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                                            <div
                                                                className={`${progressColor} h-3 transition-all duration-500`}
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>

                                                    </div>
                                                );
                                            })()
                                        ) : (
                                            <div className="col-span-3 mt-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
                                                ⚠ No target found for this year.
                                            </div>
                                        )
                                    )}


                                </div>


                                {form.impactIndicators.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeImpact(i)}
                                        className="text-red-600 border border-red-500 px-4 py-1 rounded-lg w-fit"
                                    >
                                        Remove
                                    </button>
                                )}

                            </div>
                        );
                    })}

                    <button
                        type="button"
                        onClick={addImpact}
                        className="text-blue-600 border border-blue-500 px-4 py-2 rounded-lg"
                    >
                        + Add
                    </button>

                    {/* OUTCOME INDICATORS */}
                    <h3 className="font-semibold text-base">Objectives/Outcome Indicator Reporting <span className="text-red-500">*</span></h3>

                    {form.outcomeIndicators.map((row, i) => {

                        const indicator = outcomeList.find(ind =>
                            ind.target_year?.toString().trim() ===
                            row.year?.toString().trim()
                        );


                        return (
                            <div
                                key={i}
                                className="bg-gray-50 p-4 rounded-xl grid grid-cols-1 gap-4"
                            >

                                <Input
                                    label="Outcome Indicator"
                                    value={row.name}
                                    onChange={(e) =>
                                        updateOutcome(i, "name", e.target.value)
                                    }
                                />

                                <div className="grid grid-cols-2 gap-6">
                                    {/* Year Selection */}
                                    <Select
                                        label="Target Year"
                                        value={row.year}
                                        onChange={(e) =>
                                            updateOutcome(i, "year", e.target.value)
                                        }
                                    >
                                        <option value="">Select Year</option>
                                        {outcomeYears.map(year => (
                                            <option key={year} value={year}>
                                                {year}
                                            </option>
                                        ))}
                                    </Select>

                                    {/* Reported Value */}
                                    <Input
                                        label="Reported Value"
                                        type="number"
                                        value={row.reported_value}
                                        onChange={(e) =>
                                            updateOutcome(i, "reported_value", e.target.value)
                                        }
                                    />

                                    {/* Progress Preview */}
                                    {row.year && row.name && (
                                        indicator ? (
                                            (() => {
                                                const progress = calculateProgress(
                                                    row.reported_value,
                                                    indicator.target_value
                                                );

                                                const progressColor =
                                                    progress >= 80
                                                        ? "bg-green-500"
                                                        : progress >= 50
                                                            ? "bg-yellow-500"
                                                            : "bg-red-500";

                                                const badgeColor =
                                                    progress >= 80
                                                        ? "text-green-700 bg-green-100"
                                                        : progress >= 50
                                                            ? "text-yellow-700 bg-yellow-100"
                                                            : "text-red-700 bg-red-100";

                                                return (
                                                    <div className="col-span-3 mt-2 bg-white border rounded-lg p-4 shadow-sm">

                                                        {/* Top Row */}
                                                        <div className="flex justify-between items-center mb-2 text-sm">

                                                            <span className="px-3 py-1 rounded-full bg-gray-100 text-gray-700 font-medium">
                                                                🎯 Target: {indicator.target_value}
                                                            </span>

                                                            <span className={`px-3 py-1 rounded-full font-semibold ${badgeColor}`}>
                                                                {progress}%
                                                            </span>
                                                        </div>

                                                        {/* Progress Bar */}
                                                        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                                                            <div
                                                                className={`${progressColor} h-3 transition-all duration-500`}
                                                                style={{ width: `${progress}%` }}
                                                            />
                                                        </div>

                                                    </div>
                                                );
                                            })()
                                        ) : (
                                            <div className="col-span-3 mt-2 bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-600">
                                                ⚠ No target found for this year.
                                            </div>
                                        )
                                    )}

                                </div>


                                {form.outcomeIndicators.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeOutcome(i)}
                                        className="text-red-600 border border-red-500 px-4 py-1 rounded-lg w-fit"
                                    >
                                        Remove
                                    </button>
                                )}

                            </div>
                        );
                    })}

                    <button
                        type="button"
                        onClick={addOutcome}
                        className="text-blue-600 border border-blue-500 px-4 py-2 rounded-lg"
                    >
                        + Add
                    </button>

                    {/* OUTCOME TARGET REPORTING */}
                    <h3 className="font-semibold text-base">
                        Objectives/Outcome Target Reporting <span className="text-red-500">*</span>
                    </h3>

                    {form.outcomeTargets.map((row, i) => (
                        <div
                            key={i}
                            className="bg-gray-50 p-4 rounded-xl space-y-4"
                        >

                            <Textarea
                                label="Target Description & Achievement"
                                placeholder="Describe target and current achievement..."
                                value={row.description}
                                onChange={(e) =>
                                    updateOutcomeTarget(i, e.target.value)
                                }
                            />

                            {form.outcomeTargets.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeOutcomeTarget(i)}
                                    className="text-red-600 border border-red-500 px-4 py-1 rounded-lg w-fit"
                                >
                                    Remove
                                </button>
                            )}

                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addOutcomeTarget}
                        className="text-blue-600 border border-blue-500 px-4 py-2 rounded-lg"
                    >
                        + Add
                    </button>


                    {/* ACTIONS */}
                    <div className="flex justify-end gap-3 pt-4 border-t">

                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2 bg-orange-300 hover:bg-orange-400 text-white rounded"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="px-5 py-2 bg-green-600 text-white rounded"
                        >
                            {isEdit ? "Update" : "Save"}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

/* =====================
   REUSABLE INPUTS
===================== */

function Input({
    label,
    value,
    onChange,
    type = "text",
    name,
    placeholder,
    min,
    max
}) {
    return (
        <div>
            {label && (
                <label className="block text-sm font-medium mb-1 text-gray-700">
                    {label}
                </label>
            )}

            <input
                type={type}        // ✅ NOW WORKS
                name={name}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
                min={min}      // ✅ FORWARDED
                max={max}
                className="
          w-full rounded-lg border
          px-3 py-2
          focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
            />
        </div>
    );
}


function Select({ label, name, value, onChange, children, required, disabled = false }) {
    return (
        <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <select
                name={name}
                value={value}
                onChange={onChange}
                disabled={disabled}
                className="
          w-full rounded-lg border
          px-3 py-2 bg-white
          focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
            >
                {children}
            </select>
        </div>
    );
}

function Textarea({
    label,
    value,
    onChange,
    name,
    placeholder
}) {
    return (
        <div>
            {label && (
                <label className="block text-sm font-medium mb-1 text-gray-700">
                    {label}
                </label>
            )}

            <textarea
                name={name}
                value={value}
                placeholder={placeholder}
                onChange={onChange}
                rows={4}
                className="
          w-full rounded-lg border
          px-3 py-2
          focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
            />
        </div>
    );
}
