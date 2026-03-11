import { X, Upload } from "lucide-react";

export default function ProgressView({ report, onClose }) {
    if (!report) return null;

    const attendance = report.attendance || {};
    const files = report.files || [];

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center">
            <div className="bg-white w-full max-w-3xl rounded-2xl shadow-lg overflow-hidden">

                {/* HEADER */}
                <div className="flex justify-between items-center px-6 py-4 border-b">
                    <h2 className="text-xl font-semibold text-green-700">
                        Progress Report Details
                    </h2>
                    <button onClick={onClose}>
                        <X className="text-gray-500 hover:text-gray-800" />
                    </button>
                </div>

                {/* BODY */}
                <div className="p-6 space-y-10 max-h-[80vh] overflow-y-auto small-scrollbar">

                    {/* BASIC INFO */}
                    <Section title="Basic Information">
                        <Grid>
                            <ViewField label="Report Type" value={report.report_type ?? "-"} />
                            <ViewField label="Program" value={report.program ?? "-"} />
                            <ViewField label="Status" value={report.status ?? "-"} />
                            <ViewField
                                label="Report Date"
                                value={
                                    report.report_date
                                        ? new Date(report.report_date).toLocaleDateString()
                                        : "-"
                                }
                            />
                        </Grid>
                    </Section>

                    {/* ACTIVITY / EVENT */}
                    <Section title="Donor Name / Event">
                        <Grid>
                            <ViewField label="Donor Name" value={report.activity?.donor_name ?? "-"} />
                            <ViewField label="Event Name" value={report.event_name ?? "N/A"} />
                            <ViewField label="Organizer" value={report.organizer ?? "N/A"} />
                        </Grid>
                    </Section>

                    {/* ATTENDANCE */}
                    <Section title="Attendance">
                        <Grid>
                            <ViewField label="Male" value={attendance.male ?? "0"} />
                            <ViewField label="Female" value={attendance.female ?? "0"} />
                            <ViewField label="Other" value={attendance.other ?? "0"} />
                        </Grid>

                        <SubTitle>Community / Identity Groups</SubTitle>
                        <Grid>
                            <ViewField label="LGBTQIA+" value={attendance.lgbtqia ?? "0"} />
                            <ViewField label="Indigenous" value={attendance.indigenous ?? "0"} />
                            <ViewField label="PWD" value={attendance.pwd ?? "0"} />
                            <ViewField label="Monks" value={attendance.monks ?? "0"} />
                            <ViewField label="Youth" value={attendance.youth ?? "0"} />
                        </Grid>

                        <SubTitle>Institutional Participants</SubTitle>
                        <Grid>
                            <ViewField label="Organizations" value={attendance.organizations ?? "0"} />
                            <ViewField label="Ministries" value={attendance.ministries ?? "0"} />
                            <ViewField label="Communities" value={attendance.communities ?? "0"} />
                            <ViewField label="Governments" value={attendance.governments ?? "0"} />
                        </Grid>
                    </Section>

                    {/* DESCRIPTIONS */}
                    <Section title="Descriptions">
                        <TextBlock label="Progress Description" value={report.notes} />
                        <TextBlock label="Challenges" value={report.challenges} />
                        <TextBlock label="Lessons Learnt" value={report.lessons} />
                        <TextBlock label="Solution & Innovation" value={report.solution} />
                    </Section>

                    {/* EVIDENCE */}
                    <Section title="Evidence & Documents">
                        {files.length === 0 && (
                            <p className="text-sm text-gray-500 italic">No files uploaded</p>
                        )}

                        <div className="grid gap-4">
                            {files.map((f, i) => {
                                const ext = f.file_path.split(".").pop().toLowerCase();
                                const isImage = ["jpg", "jpeg", "png", "webp"].includes(ext);
                                const BASE = import.meta.env.VITE_API_BASE_URL; // ✅ don’t hardcode 127.0.0.1
                                const url = `${BASE}/storage/${f.file_path}`;

                                return isImage ? (
                                    <div className="grid grid-cols-3 gap-4">
                                        <img
                                            key={i}
                                            src={url}
                                            alt="uploaded"
                                            className="
                                                h-full w-full object-cover rounded-lg border
                                                cursor-pointer
                                                hover:opacity-90
                                            "
                                        />
                                    </div>
                                ) : (
                                    <div className="grid gap-4">
                                        <a
                                            key={i}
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
                    </Section>

                </div>

                {/* FOOTER */}
                <div className="flex justify-end px-4 py-2 border-t bg-gray-10">
                    <button
                        onClick={onClose}
                        className="px-6 py-2 rounded-lg text-white bg-orange-300 hover:bg-orange-400"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

/* =====================
   SMALL UI COMPONENTS
===================== */

function Section({ title, children }) {
    return (
        <div className="space-y-4">
            <h3 className="text-lg font-semibold text-green-600">{title}</h3>
            {children}
        </div>
    );
}

function SubTitle({ children }) {
    return <p className="text-base font-semibold text-green-600 mt-4">{children}</p>;
}

function Grid({ children }) {
    return <div className="grid md:grid-cols-3 gap-4">{children}</div>;
}

function ViewField({ label, value }) {
    return (
        <div>
            <p className="text-sm text-gray-600 mb-1">{label}</p>
            <div className="bg-green-100 rounded-lg px-3 py-2 text-sm">
                {value || "-"}
            </div>
        </div>
    );
}

function TextBlock({ label, value }) {
    return (
        <div>
            <p className="text-ms text-gray-600 mb-1">{label}</p>
            <div className="bg-green-100 rounded-lg px-3 py-2 text-sm min-h-[60px]">
                {value || "-"}
            </div>
        </div>
    );
}
