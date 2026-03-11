import { X } from "lucide-react";

export default function PlanningForm({
    form,
    editingId,
    onChange,
    onSubmit,

    programs,
    projects,

    updateDonor,
    addDonor,
    removeDonor,

    updateTarget,
    addTarget,
    removeTarget,

    updateYearlyTarget,
    addYearlyTarget,
    removeYearlyTarget,

    components,
    onClose,
}) {

    const user = JSON.parse(localStorage.getItem("user"));
    const isAdmin = user?.role === "admin";

    return (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center">

            <div className="bg-white w-full max-w-4xl rounded-xl">

                <div className="flex justify-between p-4 border-b">
                    <h3 className="font-semibold text-xl text-green-600">
                        {editingId ? "Edit Activity" : "Create Activity"}
                    </h3>
                    <button onClick={onClose}><X /></button>
                </div>

                <form
                    onSubmit={onSubmit}
                    className="p-6 space-y-4 max-h-[88vh] overflow-auto small-scrollbar"
                >

                    {/* Projects */}
                    <div className="grid grid-cols-2 gap-5">

                        <Select
                            label="Program Name"
                            name="program_id"
                            value={form.program_id}
                            onChange={onChange}
                            required
                            disabled={!isAdmin}
                        >
                            {isAdmin && (
                                <option value="">Select Program</option>
                            )}
                            {programs.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.name}
                                </option>
                            ))}
                        </Select>

                        <Select
                            label="Project Code"
                            name="project_id"
                            value={form.project_id}
                            onChange={onChange}
                            required
                        >
                            <option value="">Select Project Code</option>
                            {projects.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.project_code}
                                </option>
                            ))}
                        </Select>

                        <Input
                            label="Donor Name"
                            name="donorName"
                            value={form.donorName || ""}
                            onChange={onChange}
                        />

                        <Input
                            label="NGOF Budget Code in Annual Operational Budget"
                            name="budgetCode"
                            value={form.budgetCode || ""}
                            onChange={onChange}
                        />

                    </div>

                    <Textarea
                        label="Project Activity Description"
                        name="projectGoal"
                        value={form.projectGoal}
                        onChange={onChange}
                        required
                    />


                    <h3 className="font-semibold text-lg">Donor Information</h3>

                    {form.donors.map((d, i) => (
                        <div key={i} className="bg-gray-50 p-4 rounded-xl grid grid-cols-2 gap-4">

                            <Input
                                label="Donor Code"
                                type="text"
                                value={d.code}
                                onChange={(e) => updateDonor(i, "code", e.target.value)}
                                required
                            />

                            <Input
                                label="Activity Budget ($)"
                                type="number"
                                value={d.amount}
                                onChange={(e) => updateDonor(i, "amount", e.target.value)}
                                required
                            />

                            {form.donors.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeDonor(i)}
                                    className="text-red-600 border border-red-500 px-4 py-1 rounded-lg w-fit"
                                >
                                    Remove
                                </button>
                            )}

                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addDonor}
                        className="text-blue-600 border border-blue-500 px-4 py-2 rounded-lg"
                    >
                        + Add
                    </button>
                    <h3 className="font-semibold text-lg">Activity Total Target / Output</h3>

                    {form.targets.map((t, i) => (
                        <div key={i} className="bg-gray-50 p-4 rounded-xl">

                            <Input
                                label="Target / Output Description"
                                value={t.description}
                                onChange={(e) => updateTarget(i, e.target.value)}
                                required
                            />

                            {form.targets.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeTarget(i)}
                                    className="text-red-600 border border-red-500 px-4 py-1 rounded-lg w-fit mt-4"
                                >
                                    Remove
                                </button>
                            )}

                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addTarget}
                        className="text-blue-600 border border-blue-500 px-4 py-2 rounded-lg"
                    >
                        + Add
                    </button>

                    <h3 className="font-semibold text-lg">Activity Yearly Target / Output</h3>

                    {form.yearlyTargets.map((y, i) => (
                        <div key={i} className="bg-gray-50 p-4 rounded-xl grid grid-cols-2 gap-4">

                            <Input
                                label="Year"
                                type="number"
                                value={y.year}
                                onChange={(e) => updateYearlyTarget(i, "year", e.target.value)}
                                required
                            />

                            <Input
                                label="Target / Output"
                                type="number"
                                value={y.target}
                                onChange={(e) => updateYearlyTarget(i, "target", e.target.value)}
                                required
                            />

                            {form.yearlyTargets.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => removeYearlyTarget(i)}
                                    className="text-red-600 border border-red-500 px-4 py-1 w-fit rounded-lg"
                                >
                                    Remove
                                </button>
                            )}

                        </div>
                    ))}

                    <button
                        type="button"
                        onClick={addYearlyTarget}
                        className="text-blue-600 border border-blue-500 px-4 py-2 rounded-lg"
                    >
                        + Add
                    </button>


                    {/* DATES */}
                    <div className="grid grid-cols-2 gap-5">

                        <Input
                            type="date"
                            label="Activity Start Date "
                            name="start"
                            value={form.start}
                            onChange={onChange}
                            required
                        />

                        <Input
                            type="date"
                            label="Activity End Date "
                            name="end"
                            value={form.end}
                            onChange={onChange}
                            required
                        />

                    </div>

                    {/* COMPONENT */}
                    <Select
                        label="Component"
                        name="component"
                        value={form.component}
                        onChange={onChange}
                        required
                    >
                        <option value="">Select Component</option>
                        {components.map((c) => (
                            <option key={c.value} value={c.value}>
                                {c.label}
                            </option>
                        ))}
                    </Select>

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
                            Save
                        </button>

                    </div>
                </form>
            </div>
        </div>
    );
}

/* ============================
   REUSABLE INPUTS
============================ */

function Input({ label, name, value, onChange, type = "text", required }) {
    return (
        <div>
            <label className="block text-sm font-medium mb-1 text-gray-700">
                {label} {required && <span className="text-red-500">*</span>}
            </label>

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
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

function Select({ label, name, value, onChange, required, children, disabled = false }) {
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

/* ============================
   ACTION MENU
============================ */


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
