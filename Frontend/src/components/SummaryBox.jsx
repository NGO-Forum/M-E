export default function SummaryBox({ title, items }) {
  return (
    <div className="bg-white p-6 rounded-xl shadow">

      <h4 className="font-semibold mb-4">{title}</h4>

      <div className="grid grid-cols-2 gap-6">
        {items.map((i, index) => (
          <div key={index} className="text-center">
            <p className={`text-2xl font-bold ${i.color}`}>
              {i.value}
            </p>
            <p className="text-sm text-gray-500">
              {i.label}
            </p>
          </div>
        ))}
      </div>

    </div>
  );
}
