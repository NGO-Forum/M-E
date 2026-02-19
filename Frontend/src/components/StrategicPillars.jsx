export default function StrategicPillars({ pillars }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow space-y-6">

      <h3 className="text-lg font-semibold">Strategic Pillars</h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {pillars.map((p, i) => (
          <div key={i}>
            <div className="flex justify-between mb-2">
              <span className="font-medium">{p.name}</span>
              <span className="font-bold">{p.weight}%</span>
            </div>

            <div className="w-full h-3 bg-gray-200 rounded-full">
              <div
                className="h-3 rounded-full"
                style={{
                  width: `${p.weight}%`,
                  backgroundColor: p.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Weight Distribution */}
      <div>
        <p className="text-sm text-gray-600 mb-2">
          Weight Distribution
        </p>

        <div className="flex h-6 rounded overflow-hidden">
          {pillars.map((p, i) => (
            <div
              key={i}
              className="flex items-center justify-center text-white text-xs font-semibold"
              style={{
                width: `${p.weight}%`,
                backgroundColor: p.color,
              }}
            >
              {p.weight}%
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
