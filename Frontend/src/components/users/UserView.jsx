export default function UserView({ user, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">

      <div className="bg-white w-full max-w-md rounded-2xl shadow-xl overflow-hidden">

        {/* TOP */}
        <div className="bg-green-600 text-white text-center p-8 relative">

          <div className="w-28 h-28 mx-auto rounded-full bg-white text-green-600 flex items-center justify-center text-4xl font-bold mb-3 overflow-hidden">
            {user.image ? (
              <img
                src={`http://127.0.0.1:8000/storage/${user.image}`}
                className="w-full h-full object-cover"
              />
            ) : (
              user.name[0]
            )}
          </div>

          <h2 className="text-xl font-semibold">{user.name}</h2>
          <p className="opacity-90">{user.position}</p>

          <button
            onClick={onClose}
            className="absolute top-3 right-4 text-xl"
          >
            ✕
          </button>
        </div>

        {/* DETAILS */}
        <div className="p-6 space-y-4">

          <Row label="Email" value={user.email} />
          <Row label="Role" value={user.role} />
          <Row label="Program" value={user.program} />

        </div>

        {/* FOOTER */}
        <div className="p-4 border-t text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-green-600 text-white rounded-lg"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
}

/* -------------------- */

function Row({ label, value }) {
  return (
    <div className="flex justify-between">
      <span className="text-gray-500">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
