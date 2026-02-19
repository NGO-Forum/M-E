export default function ProgressFilter({ filters, setFilters }) {

  const handleChange = (e) => {
    setFilters(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="bg-white rounded-xl shadow border p-4 mt-4">

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">

        {/* DONOR CODE */}
        <div>
          <label className="block text-base font-medium mb-1">
            Donor Code
          </label>
          <input
            type="text"
            name="donorCode"
            value={filters.donorCode}
            onChange={handleChange}   
            placeholder="Search donor..."
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {/* CREATED BY */}
        <div>
          <label className="block text-base font-medium mb-1">
            Created By
          </label>
          <input
            type="text"
            name="createdBy"
            value={filters.createdBy}
            onChange={handleChange}   
            placeholder="User name..."
            className="w-full border rounded-lg px-3 py-2"
          />
        </div>

        {/* PROGRAM */}
        <div>
          <label className="block text-base font-medium mb-1">
            Program
          </label>
          <select
            name="program"
            value={filters.program}
            onChange={handleChange}   
            className="w-full border rounded-lg px-3 py-2"
          >
            <option value="">All Programs</option>
            <option value="RITI">RITI</option>
            <option value="PALI">PALI</option>
            <option value="SACHAS">SACHAS</option>
            <option value="MACOR">MACOR</option>
          </select>
        </div>

        {/* RESET */}
        <div className="flex items-end mb-1">
          <button
            onClick={() =>
              setFilters({
                donorCode: "",
                createdBy: "",
                program: "",
              })
            }
            className="px-4 py-2 bg-orange-300 text-white rounded-lg hover:bg-orange-400"
          >
            Reset
          </button>
        </div>

      </div>
    </div>
  );
}
