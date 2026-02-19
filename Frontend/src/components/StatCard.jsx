export default function StatCard({ title, value, subtitle, color, icon: Icon }) {
  return (
    <div className={`bg-white p-5 rounded-xl shadow-sm border-l-4 ${color}`}>
      <p className="text-base font-semibold text-gray-700">{title}</p>

      {Icon && (
        <div className="p-2 rounded-lg flex items-center justify-start gap-6">
          <Icon size={24} className="text-green-600" />
          <span className="text-2xl font-bold mt-1 text-gray-800">{value}</span>
        </div>
      )}

      <p className="text-xs text-gray-400 mt-2">
        {subtitle}
      </p>
    </div>
  );
}
