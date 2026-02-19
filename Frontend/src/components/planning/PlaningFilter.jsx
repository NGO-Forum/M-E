export default function PlanningFilter({
    filters,
    onChange,
    programs = [],
    onReset,
}) {

    return (
        <div className="bg-white rounded-xl shadow border p-4 mt-6">

            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">

                {/* ACTIVITY */}
                <div>
                    <label className="text-base font-medium">Activity</label>
                    <input
                        name="name"
                        value={filters.name}
                        onChange={onChange}
                        placeholder="Search activity..."
                        className="w-full rounded-lg border
                            px-3 py-2
                            focus:outline-none
                            focus:ring-2 focus:ring-green-500
                            focus:border-green-500 mt-1
                            "
                    />
                </div>

                {/* DONOR */}
                <div>
                    <label className="text-base font-medium">Donor</label>
                    <input
                        name="donor"
                        value={filters.donor}
                        onChange={onChange}
                        placeholder="Donor code..."
                        className="w-full rounded-lg border
                            px-3 py-2
                            focus:outline-none
                            focus:ring-2 focus:ring-green-500
                            focus:border-green-500 mt-1
                            "
                    />
                </div>

                {/* PROJECT */}
                <div>
                    <label className="text-base font-medium">Project Code</label>
                    <input
                        name="project"
                        value={filters.project}
                        onChange={onChange}
                        placeholder="Project code..."
                        className="w-full rounded-lg border
                            px-3 py-2
                            focus:outline-none
                            focus:ring-2 focus:ring-green-500
                            focus:border-green-500 mt-1
                            "
                    />
                </div>

                {/* PROGRAM */}
                {/* PROGRAM */}
                <div>
                    <label className="text-base font-medium">Program Name</label>
                    <select
                        name="program"
                        value={filters.program}
                        onChange={onChange}
                        className="w-full rounded-lg border
                                px-3 py-2
                                focus:outline-none
                                focus:ring-2 focus:ring-green-500
                                focus:border-green-500 mt-1
                            "
                    >
                        <option value="">All</option>

                        {programs.map(p => (
                            <option
                                key={p.id}
                                value={p.name}
                            >
                                {p.name}
                            </option>
                        ))}
                    </select>
                </div>


                {/* RESET */}
                <div className="flex items-end mb-1">
                    <button
                        type="button"
                        onClick={onReset}
                        className="px-4 py-2 bg-orange-300 text-white rounded-lg hover:bg-orange-400"
                    >
                        Reset
                    </button>
                </div>

            </div>
        </div>
    );
}

