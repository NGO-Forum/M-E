import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

export default function PieStatus({ completed, inProgress, delayed }) {

  const data = [
    { name: "Completed", value: Number(completed) || 0, color: "#10b981" },
    { name: "In Progress", value: Number(inProgress) || 0, color: "#f59e0b" },
    { name: "Delayed", value: Number(delayed) || 0, color: "#ef4444" },
  ];


  const total = data.reduce((sum, d) => sum + (d.value || 0), 0);


  return (
    <div className="relative">

      {/* CENTER TEXT */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
        <p className="text-4xl font-bold text-gray-800">{total}</p>
        <p className="text-sm text-gray-500">Total Activities</p>
      </div>

      <ResponsiveContainer width="100%" height={320}>
        <PieChart>

          <Pie
            data={data}
            dataKey="value"
            innerRadius={70}
            outerRadius={110}
            paddingAngle={4}
            label={({ percent }) =>
              percent > 0.05 ? `${(percent * 100).toFixed(0)}%` : ""
            }
            labelLine={false}
          >
            {data.map((item, index) => (
              <Cell key={index} fill={item.color} />
            ))}
          </Pie>

          {/* CUSTOM TOOLTIP */}
          <Tooltip
            formatter={(value, name) => [`${value}`, name]}
          />

          {/* CLEAN LEGEND */}
          <Legend
            iconType="circle"
            verticalAlign="bottom"
          />

        </PieChart>
      </ResponsiveContainer>

    </div>
  );
}
