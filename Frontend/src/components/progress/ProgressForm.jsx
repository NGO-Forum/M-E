import { Upload, Calendar } from "lucide-react";
import { useRef } from "react";


export default function ProgressForm({
    form,
    activities = [],
    onChange,
    onSubmit,

    handleActivityChange,
    handleGenderChange,
    handleCommunityGroupChange,
    handleInstitutionalGroupChange,

    handleFileChange,
    handleMediaUrlChange,

    addAchievement,
    updateAchievement,
    removeAchievement,

    updateDonorRemark,
    onClose
}) {
    const fileInputRef = useRef(null);
    const BASE_URL = import.meta.env.VITE_API_BASE_URL;
    const user = JSON.parse(localStorage.getItem("user"));
    const isAdmin = user?.role === "admin";


    return (
        <div className="p-6 space-y-8 max-h-[88vh] overflow-auto small-scrollbar">
            <div>
                <label className="block text-lg font-medium">
                    What type of report are you submitting?
                </label>
                <p className="text-sm text-gray-500 mb-2">
                    Please select one option below
                </p>


                <div className="grid grid-cols-2 gap-4">

                    {/* PROJECT */}
                    <label
                        className={`
                       border rounded-xl p-4 cursor-pointer flex items-center gap-3
                       ${form.reportType === "project"
                                ? "border-green-600 bg-green-50 ring-2 ring-green-300"
                                : "border-gray-300 hover:border-green-400"}
                       `}
                    >
                        <input
                            type="radio"
                            name="reportType"
                            value="project"
                            checked={form.reportType === "project"}
                            onChange={onChange}
                            className="hidden"
                        />

                        <div className="flex flex-col">
                            <span className="font-medium">Project Activity ( Planned )</span>
                            <span className="text-xs text-gray-500">
                                Activity from approved proposal
                            </span>
                        </div>
                    </label>

                    {/* EVENT */}
                    <label
                        className={`
                       border rounded-xl p-4 cursor-pointer flex items-center gap-3
                       ${form.reportType === "event"
                                ? "border-blue-600 bg-blue-50 ring-2 ring-blue-300"
                                : "border-gray-300 hover:border-blue-400"}
                       `}
                    >
                        <input
                            type="radio"
                            name="reportType"
                            value="event"
                            checked={form.reportType === "event"}
                            onChange={onChange}
                            className="hidden"
                        />

                        <div className="flex flex-col">
                            <span className="font-medium">Other Event ( Unplanned )</span>
                            <span className="text-xs text-gray-500">
                                Meeting, forum, campaign, etc.
                            </span>
                        </div>
                    </label>

                </div>
            </div >

            {/* PROJECT MODE */}
            {
                form.reportType === "project" && (
                    <div className="space-y-8">
                        {/* DATE + STATUS */}
                        <div className="grid md:grid-cols-2 gap-4">

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Activity Code (from Proposal)
                                </label>

                                <select
                                    name="activity_id"
                                    value={form.activity_id}
                                    onChange={handleActivityChange}
                                    className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                >
                                    <option value="">All Activity</option>
                                    {activities.map(a => (
                                        <option key={a.id} value={a.id}>
                                            {a.donor_name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Program Name
                                </label>

                                <select
                                    name="program"
                                    value={form.program}
                                    onChange={onChange}
                                    disabled={!isAdmin}
                                    className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                >
                                    {isAdmin && (
                                        <option value="">Select Program</option>
                                    )}
                                    <option>RITI</option>
                                    <option>MACOR</option>
                                    <option>SACHAS</option>
                                    <option>PALI</option>
                                </select>
                            </div>


                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Reporting Date
                                </label>

                                <div className="relative">
                                    <Calendar
                                        size={16}
                                        className="absolute left-3 top-4 text-gray-400"
                                    />

                                    <input
                                        type="date"
                                        name="report_date"
                                        value={form.date}
                                        onChange={(e) =>
                                            onChange({
                                                target: {
                                                    name: "date",
                                                    value: e.target.value
                                                }
                                            })
                                        }
                                        className="w-full rounded-lg border px-9 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">
                                    Status
                                </label>

                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={onChange}
                                    className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                >
                                    <option>In Progress</option>
                                    <option>Completed</option>
                                </select>
                            </div>

                        </div>

                        <div className="space-y-3">
                            <h3 className="font-semibold text-lg">Donor Information</h3>

                            {form.donors.length === 0 && (
                                <p className="text-sm text-gray-500 italic">
                                    No donors linked to this activity
                                </p>
                            )}

                            {form.donors.map((d, i) => (
                                <div
                                    key={i}
                                    className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-xl"
                                >

                                    {/* DONOR CODE (READ ONLY) */}
                                    <div>
                                        <label className="text-sm font-medium">Donor Code</label>
                                        <input
                                            value={d.code || ""}
                                            readOnly
                                            className="w-full border rounded-lg px-3 py-2 bg-gray-100"
                                        />
                                    </div>

                                    {/* REMARKS (EDITABLE) */}
                                    <div className="col-span-2">
                                        <label className="text-sm font-medium">Remarks</label>
                                        <input
                                            value={d.remarks || ""}
                                            onChange={(e) =>
                                                updateDonorRemark(i, e.target.value)
                                            }
                                            placeholder="Additional notes"
                                            className="w-full border rounded-lg px-3 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                        />
                                    </div>

                                </div>
                            ))}
                        </div>

                        {/* ACTIVITY OUTPUT / TARGET ACHIEVED */}
                        <div className="bg-slate-50 border rounded-xl p-5 space-y-4">

                            <h4 className="font-semibold text-gray-700">
                                Activity Output / Target Achieved
                            </h4>

                            {form.achievements.map((a, i) => (
                                <div
                                    key={i}
                                    className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-white p-4 rounded-lg border"
                                >

                                    {/* YEAR */}
                                    <div>
                                        <label className="block text-sm font-medium mb-1">
                                            Year
                                        </label>
                                        <input
                                            type="number"
                                            placeholder="2024"
                                            value={a.year}
                                            onChange={(e) =>
                                                updateAchievement(i, "year", e.target.value)
                                            }
                                            className="w-full border rounded-lg px-3 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                        />
                                    </div>

                                    {/* DESCRIPTION */}
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium mb-1">
                                            Achievement Description
                                        </label>
                                        <input
                                            type="text"
                                            placeholder="Describe what was achieved"
                                            value={a.description}
                                            onChange={(e) =>
                                                updateAchievement(i, "description", e.target.value)
                                            }
                                            className="w-full border rounded-lg px-3 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                                        />
                                    </div>

                                    {/* REMOVE */}
                                    {form.achievements.length > 1 && (
                                        <button
                                            type="button"
                                            onClick={() => removeAchievement(i)}
                                            className="text-red-600 border border-red-500 px-3 py-1 rounded-lg w-fit"
                                        >
                                            Remove
                                        </button>
                                    )}

                                </div>
                            ))}

                            {/* ADD BUTTON */}
                            <button
                                type="button"
                                onClick={addAchievement}
                                className="border border-blue-500 text-blue-600 px-4 py-2 rounded-lg hover:bg-blue-50"
                            >
                                + Add
                            </button>

                        </div>
                    </div>
                )
            }

            {
                form.reportType === "event" && (
                    <div className="grid md:grid-cols-3 gap-4">
                        <div className="col-span-3">
                            <label className="block text-sm font-medium mb-1">
                                Event Name
                            </label>

                            <input
                                name="eventName"
                                value={form.eventName}
                                onChange={onChange}
                                placeholder="Enter event name"
                                className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                            />
                        </div>


                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Program
                            </label>

                            <select
                                name="program"
                                value={form.program}
                                onChange={onChange}
                                className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                            >
                                <option value="">Select Program</option>
                                <option>RITI</option>
                                <option>MACOR</option>
                                <option>SACHAS</option>
                                <option>PALI</option>
                            </select>
                        </div>

                        <div className="col-span-2">
                            <label className="block text-sm font-medium mb-1">
                                Organizer ( NGO Name or Institutional )
                            </label>

                            <input
                                name="organizer"
                                value={form.organizer}
                                onChange={onChange}
                                placeholder="Institutional"
                                className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
                            />
                        </div>

                    </div>
                )
            }


            {/* ATTENDANCE CARD */}
            <div className="bg-slate-50 border rounded-xl p-5 space-y-5">

                <h4 className="font-semibold text-gray-700">
                    Attendance
                </h4>

                {/* GENDER */}
                <div>
                    <p className="text-sm font-medium text-gray-600 mb-2">
                        Gender
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

                        <SmallInput
                            label="Male"
                            value={form.attendance.gender.male ?? 0}
                            onChange={(e) =>
                                handleGenderChange("male", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Female"
                            value={form.attendance.gender.female ?? 0}
                            onChange={(e) =>
                                handleGenderChange("female", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Other"
                            value={form.attendance.gender.other ?? 0}
                            onChange={(e) =>
                                handleGenderChange("other", e.target.value)
                            }
                        />

                    </div>
                </div>

                {/* PARTICIPANT TYPE */}
                <div>

                    <p className="text-sm font-medium text-gray-600 mb-3">
                        Type of Participants
                    </p>

                    {/* COMMUNITY / IDENTITY GROUPS */}
                    <p className="text-xs font-semibold text-gray-500 mb-2">
                        Community / Identity Groups
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-5">

                        <SmallInput
                            label="LGBTQIA+ Group"
                            value={form.attendance.vulnerability.community.lgbtqia ?? 0}
                            onChange={(e) =>
                                handleCommunityGroupChange("lgbtqia", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Indigenous People"
                            value={form.attendance.vulnerability.community.indigenous ?? 0}
                            onChange={(e) =>
                                handleCommunityGroupChange("indigenous", e.target.value)
                            }
                        />

                        <SmallInput
                            label="People with Disabilities"
                            value={form.attendance.vulnerability.community.pwd ?? 0}
                            onChange={(e) =>
                                handleCommunityGroupChange("pwd", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Monks"
                            value={form.attendance.vulnerability.community.monks ?? 0}
                            onChange={(e) =>
                                handleCommunityGroupChange("monks", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Youth"
                            value={form.attendance.vulnerability.community.youth ?? 0}
                            onChange={(e) =>
                                handleCommunityGroupChange("youth", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Other"
                            value={form.attendance.vulnerability.community.other ?? 0}
                            onChange={(e) =>
                                handleCommunityGroupChange("other", e.target.value)
                            }
                        />

                    </div>

                    {/* INSTITUTIONAL PARTICIPANTS */}
                    <p className="text-xs font-semibold text-gray-500 mb-2">
                        Institutional Participants
                    </p>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">

                        <SmallInput
                            label="Organizations"
                            value={form.attendance.vulnerability.institutional.organizations ?? 0}
                            onChange={(e) =>
                                handleInstitutionalGroupChange("organizations", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Ministries"
                            value={form.attendance.vulnerability.institutional.ministries ?? 0}
                            onChange={(e) =>
                                handleInstitutionalGroupChange("ministries", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Communities"
                            value={form.attendance.vulnerability.institutional.communities ?? 0}
                            onChange={(e) =>
                                handleInstitutionalGroupChange("communities", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Governments"
                            value={form.attendance.vulnerability.institutional.governments ?? 0}
                            onChange={(e) =>
                                handleInstitutionalGroupChange("governments", e.target.value)
                            }
                        />

                        <SmallInput
                            label="Other"
                            value={form.attendance.vulnerability.institutional.other ?? 0}
                            onChange={(e) =>
                                handleInstitutionalGroupChange("other", e.target.value)
                            }
                        />

                    </div>

                </div>


            </div>


            {/* NOTES */}
            <div>
                <label className="block text-sm font-medium mb-2">
                    Activity Progress Description (When, Where, Who, Why, How)
                </label>

                <input
                    name="when"
                    value={form.when}
                    onChange={onChange}
                    placeholder="Enter date of activity..."
                    className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500 mb-2
        "
                />

                <input
                    name="where"
                    value={form.where}
                    onChange={onChange}
                    placeholder="Enter location of activity..."
                    className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500 mb-2
        "
                />

                <textarea
                    rows={4}
                    name="notes"
                    value={form.notes}
                    onChange={onChange}
                    placeholder="Enter Activity Progress Description ..."
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none
                        focus:ring-2 focus:ring-green-500
                    focus:border-green-500"
                />
            </div>

            {/* Challenges Faced */}
            <div>
                <label className="block text-sm font-medium mb-2">
                    Challenges Faced
                </label>

                <textarea
                    rows={4}
                    name="challeng"
                    value={form.challeng}
                    onChange={onChange}
                    placeholder="Enter Challenges Faced ..."
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500"
                />
            </div>

            {/* Lessons Learnt */}
            <div>
                <label className="block text-sm font-medium mb-2">
                    Lessons Learnt
                </label>

                <textarea
                    rows={4}
                    name="learn"
                    value={form.learn}
                    onChange={onChange}
                    placeholder="Enter Lessons Learnt ..."
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500"
                />
            </div>

            {/* Solution & Innovation */}
            <div>
                <label className="block text-sm font-medium mb-2">
                    Solution & Innovation
                </label>

                <textarea
                    rows={4}
                    name="solution"
                    value={form.solution}
                    onChange={onChange}
                    placeholder="Enter Solution & Innovation ..."
                    className="w-full rounded-lg border px-3 py-2 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500"
                />
            </div>


            {/* EVIDENCE UPLOAD */}
            <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-sm space-y-4">

                <div className="flex items-center gap-2">
                    <Upload className="text-green-600" size={20} />
                    <h4 className="font-semibold text-gray-800">
                        Evidence & Documents
                    </h4>
                </div>

                {/* CLICK AREA */}
                <div
                    onClick={() => fileInputRef.current?.click()}
                    className="
      border-2 border-dashed border-green-400
      rounded-xl p-8
      text-center cursor-pointer
      hover:bg-green-50 transition
    "
                >
                    <Upload size={36} className="text-green-600 mx-auto mb-3" />
                    <p className="text-sm font-medium text-gray-700">
                        Click anywhere to upload files
                    </p>
                    <p className="text-xs text-gray-400 mt-1">
                        Images, PDF (Multiple files allowed)
                    </p>
                </div>

                {/* HIDDEN INPUT */}
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={handleFileChange}
                />

                {/* FILE LIST */}
                {form.evidence.length > 0 && (
                    <div className="space-y-2">
                        {form.evidence.map((file, i) => (
                            <div
                                key={i}
                                className="flex justify-between bg-gray-50 border rounded-lg px-3 py-2 text-sm"
                            >
                                <span className="truncate">📎 {file.name}</span>
                                <span className="text-xs text-gray-400">
                                    {(file.size / 1024).toFixed(1)} KB
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* EXISTING FILES (EDIT MODE) */}
                {form.existingFiles?.length > 0 && (
                    <div className="bg-gray-50 p-4 rounded-xl space-y-3">
                        <p className="font-semibold text-sm text-gray-700">
                            Existing Uploaded Files
                        </p>

                        <div className="grid grid-cols-1 gap-4">
                            {form.existingFiles?.map((f, i) => {
                                const ext = f.file_path.split(".").pop().toLowerCase();
                                const isImage = ["jpg", "jpeg", "png", "webp"].includes(ext);
                                const url = `${BASE_URL}/storage/${f.file_path}`;

                                return isImage ? (
                                    <div key={i} className="grid grid-cols-3 gap-4">
                                        <img

                                            src={url}
                                            alt="uploaded"
                                            className="
                                                h-40 w-full object-cover rounded-lg border
                                                cursor-pointer
                                                hover:opacity-90
                                            "
                                        />
                                    </div>
                                ) : (
                                    <div key={i} className="grid gap-4">
                                        <a
                                            href={url}
                                            target="_blank"
                                            className="
                                                flex items-center gap-2
                                                p-3 rounded-lg
                                                text-sm text-blue-600
                                            "
                                        >
                                            📄 {f.file_path.split("/").pop()}
                                        </a>
                                    </div>
                                );
                            })}

                        </div>
                    </div>
                )}
            </div>

            <div>
                <label className="block text-sm font-medium mb-2">
                    Media URL
                </label>

                <input
                    name="mediaUrl"
                    value={form.mediaUrl}
                    onChange={handleMediaUrlChange}
                    placeholder="Enter url..."
                    className="w-full rounded-lg border px-3 py-2.5 focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500 mb-2
        "
                />
            </div>



            {/* ACTIONS */}
            <div className="flex justify-end gap-3 pt-4 border-t">

                <button
                    onClick={onClose}
                    className="px-6 py-2 rounded-lg text-white bg-orange-300 hover:bg-orange-400"
                >
                    Cancel
                </button>

                <button
                    onClick={onSubmit}
                    className="px-6 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700"
                >
                    Submit
                </button>

            </div>

        </div >
    );
}

/* SMALL INPUT */
function SmallInput({ label, value, onChange }) {
    return (
        <div className="flex flex-col gap-1">

            <label className="text-xs font-medium text-gray-600">
                {label}
            </label>

            <input
                type="number"
                min="0"
                value={value}
                onChange={onChange}
                placeholder="0"
                className="
          rounded-lg border px-3 py-2 text-sm
          bg-white
          focus:outline-none
          focus:ring-2 focus:ring-green-500
          focus:border-green-500
        "
            />

        </div>
    );
}