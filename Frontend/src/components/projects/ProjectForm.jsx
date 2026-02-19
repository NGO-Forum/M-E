import { X } from "lucide-react";

export default function ProjectForm({
    form,
    setForm,
    onClose,
    onSave,
    isEdit,

    addImpactIndicator,
    updateImpactIndicator,
    removeImpactIndicator,

    addObjective,
    updateObjectiveOutcome,
    updateObjectiveIndicator,
    removeObjective,
    removeObjectiveIndicator,

    handleFileChange
}) {

    const handleChange = e => {
        const { name, value, type, checked } = e.target;
        setForm(prev => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value
        }));
    };

    return (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">

            <div className="bg-white w-full max-w-3xl rounded-xl">

                {/* HEADER */}
                <div className="flex justify-between p-4 border-b">
                    <h3 className="text-xl text-green-600 font-semibold">
                        {isEdit ? "Edit Project" : "Create Project"}
                    </h3>
                    <button onClick={onClose}><X /></button>
                </div>

                {/* FORM */}
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        onSave();
                    }}
                    className="p-6 space-y-4 max-h-[88vh] overflow-auto small-scrollbar"
                >

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="text-sm font-medium text-gray-700 mb-1 block">
                                Program Name <span className="text-red-500">*</span>
                            </label>

                            <div className="flex gap-4 flex-wrap">
                                {["PALI", "SACHAS", "RITI", "MARCOR"].map((p) => (
                                    <label key={p} className="flex items-center gap-2">

                                        <input
                                            type="checkbox"
                                            value={p}
                                            checked={form.program.includes(p)}
                                            onChange={(e) => {
                                                if (e.target.checked) {
                                                    setForm(prev => ({
                                                        ...prev,
                                                        program: [...prev.program, p]
                                                    }));
                                                } else {
                                                    setForm(prev => ({
                                                        ...prev,
                                                        program: prev.program.filter(x => x !== p)
                                                    }));
                                                }
                                            }}
                                        />

                                        {p}

                                    </label>
                                ))}

                            </div>
                        </div>

                        <Input label="Project Code" name="projectCode" value={form.projectCode} onChange={handleChange} required />
                    </div>

                    <Input label="Project Title/Name" name="projectName" value={form.projectName} onChange={handleChange} required />

                    <Textarea label="Project Impact/Goal" name="projectGoal" value={form.projectGoal} onChange={handleChange} required />

                    {/* ================= Impact / Goal Indicators ================= */}

                    <div className="bg-gray-50 border rounded-xl p-5 space-y-4">

                        <h3 className="text-lg font-semibold text-gray-800">
                            Impact / Goal Indicators
                        </h3>

                        {form.impactIndicators.map((row, i) => (

                            <div
                                key={i}
                                className="bg-white border rounded-xl p-4 space-y-4"
                            >
                                <Input
                                    label={'Indicator Name'}
                                    placeholder="Indicator name"
                                    value={row.indicator}
                                    onChange={e =>
                                        updateImpactIndicator(i, "indicator", e.target.value)
                                    }
                                />

                                <Input
                                    label={'Baseline'}
                                    placeholder="Baseline"
                                    value={row.baseline}
                                    onChange={e =>
                                        updateImpactIndicator(i, "baseline", e.target.value)
                                    }
                                />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                    <Input
                                        label={'Target Year'}
                                        type="number"
                                        placeholder="Year"
                                        value={row.targetYear}
                                        onChange={e =>
                                            updateImpactIndicator(i, "targetYear", e.target.value)
                                        }
                                    />

                                    <Input
                                        label={'Target Value'}
                                        type="number"
                                        placeholder="Value"
                                        value={row.targetValue}
                                        onChange={e =>
                                            updateImpactIndicator(i, "targetValue", e.target.value)
                                        }
                                    />

                                </div>

                                {form.impactIndicators.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeImpactIndicator(i)}
                                        className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50"
                                    >
                                        Remove
                                    </button>
                                )}

                            </div>

                        ))}

                        <button
                            type="button"
                            onClick={addImpactIndicator}
                            className="mt-2 px-4 py-2 text-sm border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50"
                        >
                            + Add Indicator
                        </button>

                    </div>

                    {/* ================= Project Objectives / Outcomes ================= */}

                    <div className="space-y-4">

                        <h3 className="text-lg font-semibold text-gray-800">
                            Project Objectives / Outcomes
                        </h3>

                        {form.objectives.map((obj, objIndex) => (

                            <div
                                key={objIndex}
                                className="bg-gray-50 border rounded-xl p-5 space-y-4"
                            >

                                <Textarea
                                    label="Objective / Outcome"
                                    placeholder="Describe objective..."
                                    value={obj.outcome}
                                    onChange={e =>
                                        updateObjectiveOutcome(objIndex, e.target.value)
                                    }
                                />

                                {obj.indicators.map((ind, indIndex) => (

                                    <div
                                        key={indIndex}
                                        className="bg-white border rounded-xl p-4 space-y-4"
                                    >

                                        <Input
                                            label={'Indicator Name'}
                                            placeholder="Indicator"
                                            value={ind.indicator}
                                            onChange={e =>
                                                updateObjectiveIndicator(
                                                    objIndex,
                                                    indIndex,
                                                    "indicator",
                                                    e.target.value
                                                )
                                            }
                                        />

                                        <Input
                                            label={'Baseline'}
                                            placeholder="Baseline"
                                            value={ind.baseline}
                                            onChange={e =>
                                                updateObjectiveIndicator(
                                                    objIndex,
                                                    indIndex,
                                                    "baseline",
                                                    e.target.value
                                                )
                                            }
                                        />

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                            <Input
                                                label={'Target Year'}
                                                type="number"
                                                placeholder="Year"
                                                value={ind.targetYear}
                                                onChange={e =>
                                                    updateObjectiveIndicator(
                                                        objIndex,
                                                        indIndex,
                                                        "targetYear",
                                                        e.target.value
                                                    )
                                                }
                                            />

                                            <Input
                                                label={'Target Value'}
                                                type="number"
                                                placeholder="Value"
                                                value={ind.targetValue}
                                                onChange={e =>
                                                    updateObjectiveIndicator(
                                                        objIndex,
                                                        indIndex,
                                                        "targetValue",
                                                        e.target.value
                                                    )
                                                }
                                            />

                                        </div>

                                        {obj.indicators.length > 1 && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    removeObjectiveIndicator(objIndex, indIndex)
                                                }
                                                className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50"
                                            >
                                                Remove
                                            </button>
                                        )}

                                    </div>

                                ))}

                                {form.objectives.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removeObjective(objIndex)}
                                        className="px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50"
                                    >
                                        Remove
                                    </button>
                                )}

                            </div>

                        ))}

                        <button
                            type="button"
                            onClick={addObjective}
                            className="px-4 py-2 text-sm border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50"
                        >
                            + Add Objective
                        </button>

                    </div>



                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <Input type="date" label="Project Start Date" name="projectStart" value={form.projectStart} onChange={handleChange} required />
                        <Input type="date" label="Project End Date" name="projectEnd" value={form.projectEnd} onChange={handleChange} required />
                    </div>

                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            name="hasExtension"
                            checked={form.hasExtension}
                            onChange={handleChange}
                        />
                        <label className="text-sm font-medium">
                            Project has extension?
                        </label>
                    </div>

                    {form.hasExtension && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-green-50 p-4 rounded-lg">
                            <Input type="date" label="Extension Start" name="extensionStart" value={form.extensionStart} onChange={handleChange} />
                            <Input type="date" label="Extension End" name="extensionEnd" value={form.extensionEnd} onChange={handleChange} />
                        </div>
                    )}


                    <div className="grid grid-cols-1 gap-2">
                        <h1 className="text-sm font-medium text-gray-700">Please upload file ( Proposal, Agreement, Logframe, and Budget )</h1>

                        {/* Project Detail Upload */}
                        <label className="
                                    flex flex-col items-center justify-center
                                    border-2 border-dashed border-green-300
                                    rounded-xl p-6
                                    cursor-pointer
                                    hover:border-green-500 hover:bg-green-50
                                    transition
                                ">
                            <span className="text-green-600 text-3xl mb-2">📄</span>
                            <span className="font-medium text-sm">
                                Upload Project file
                            </span>
                            <span className="text-xs text-gray-500">
                                PDF (max 50MB)
                            </span>

                            <input
                                type="file"
                                name="projectFile"
                                accept=".pdf,.doc,.docx"
                                multiple
                                onChange={handleFileChange}
                                className="hidden"
                            />


                            {form.files?.length > 0 && (
                                <div className="mb-3 space-y-1">
                                    <p className="text-sm font-medium text-gray-700">
                                        Existing Files:
                                    </p>

                                    {form.files.map((f, i) => (
                                        <a
                                            key={i}
                                            href={`http://127.0.0.1:8000/storage/${f.file_path}`}
                                            target="_blank"
                                            className="text-blue-600 underline block text-sm"
                                        >
                                            📄 {f.file_path.split("/").pop()}
                                        </a>
                                    ))}
                                </div>
                            )}


                        </label>

                    </div>

                    <div className="flex justify-end gap-3 pt-4 border-t">

                        <button
                            type="button"
                            onClick={onClose}
                            className="px-6 py-2 bg-orange-300 text-white rounded-lg hover:bg-orange-400"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
                        >
                            Save
                        </button>

                    </div>

                </form >

            </div >

        </div >
    );
}

/* ======================
   INPUT COMPONENTS
====================== */

function Input({ label, name, value, onChange, type = "text", required, placeholder }) {
    return (
        <div>
            {label && (
                <label className="text-sm font-medium text-gray-700 mb-1 block">
                    {label} {required && <span className="text-red-500">*</span>}
                </label>
            )}
            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                className="
                    w-full rounded-lg border border-gray-300
                    px-3 py-2 text-sm
                    focus:outline-none
                    focus:ring-2 focus:ring-green-500
                    focus:border-green-500
                "
            />
        </div>
    );
}


function Select({ label, name, value, onChange, required, children }) {
    return (
        <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <select
                name={name}
                value={value}
                onChange={onChange}
                className="
          w-full rounded-lg border bg-white
          px-3 py-2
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
function Textarea({ label, name, required, value, onChange }) {
    return (
        <div>
            <label className="text-sm font-medium text-gray-700 mb-1 block">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            <textarea
                name={name}
                value={value}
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