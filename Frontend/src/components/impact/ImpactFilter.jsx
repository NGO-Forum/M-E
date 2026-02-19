export default function ImpactFilter({ filters, setFilters }) {

  const update = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const clearFilters = () => {
    setFilters({
      program: "",
      projectCode: ""
    });
  };

  return (
    <div className="bg-white p-5 rounded-xl shadow space-y-4 mt-4">

      <h3 className="font-semibold text-gray-700">
        Filter Impact Reports
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        {/* Program */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-600">
            Program
          </label>
          <select
            value={filters.program}
            onChange={e => update("program", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">All Programs</option>
            <option>RITI</option>
            <option>PALI</option>
            <option>SACHAS</option>
            <option>MACOR</option>
          </select>
        </div>

        {/* Project Code */}
        <div>
          <label className="block text-sm font-medium mb-1 text-gray-600">
            Project Code
          </label>
          <input
            type="text"
            placeholder="Search project code..."
            value={filters.projectCode}
            onChange={e => update("projectCode", e.target.value)}
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {/* Actions */}
        <div className="flex items-end gap-3">
          <button
            type="button"
            onClick={clearFilters}
            className="border border-orange-400 bg-orange-300 px-4 py-2 rounded-lg text-white hover:bg-orange-500"
          >
            Clear
          </button>
        </div>

      </div>

    </div>
  );
}

