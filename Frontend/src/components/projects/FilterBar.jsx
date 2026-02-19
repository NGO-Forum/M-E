export default function FilterBar({ filters, setFilters }) {

    const handleChange = e => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    return (
        <div className="bg-white mt-4 p-4 rounded-xl shadow border">

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

                <select
                    name="program"
                    value={filters.program}
                    onChange={handleChange}
                    className="border p-2 rounded"
                >
                    <option value="">All Programs</option>
                    <option>PALI</option>
                    <option>SACHAS</option>
                    <option>RITI</option>
                    <option>MARCOR</option>
                </select>

                <input
                    name="projectCode"
                    value={filters.projectCode}
                    onChange={handleChange}
                    placeholder="Search code"
                    className="border p-2 rounded"
                />

                <select
                    name="hasExtension"
                    value={filters.hasExtension}
                    onChange={handleChange}
                    className="border p-2 rounded"
                >
                    <option value="">All Extension</option>
                    <option value="true">Yes</option>
                    <option value="false">No</option>
                </select>

                <button
                    onClick={() =>
                        setFilters({
                            program: "",
                            projectCode: "",
                            hasExtension: ""
                        })
                    }
                    className="bg-orange-400 px-5 py-2 text-white rounded"
                >
                    Reset
                </button>

            </div>

        </div>
    );
}
