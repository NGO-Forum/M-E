import { useEffect, useState } from "react";
import { CheckCircle } from "lucide-react";
import api from "../api/api";
import ProgressForm from "../components/progress/ProgressForm";
import ProgressTable from "../components/progress/ProgressTable";
import ProgressView from "../components/progress/ProgressView";
import ProgressFilter from "../components/progress/ProgressFilter";
import Swal from "sweetalert2";


export default function Progress() {
  const [openForm, setOpenForm] = useState(false);
  const [reports, setReports] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const isEditing = Boolean(editingId);
  const [viewReport, setViewReport] = useState(null);


  const user = JSON.parse(localStorage.getItem("user"));

  const [form, setForm] = useState({
    reportType: "",
    activity_id: "",
    date: "",
    status: "In Progress",
    eventName: "",
    program: "",
    organizer: "",
    notes: "",
    when: "",
    where: "",
    challeng: "",
    learn: "",
    solution: "",
    mediaUrl: "",
    images: [],
    evidence: [],
    donors: [],
    achievements: [{ year: "", description: "" }],
    attendance: {
      gender: { male: 0, female: 0, other: 0 },
      vulnerability: {
        community: {
          lgbtqia: 0, indigenous: 0, pwd: 0, monks: 0, youth: 0, other: 0,
        },
        institutional: {
          organizations: 0, ministries: 0, communities: 0,
          governments: 0, other: 0,
        }
      }
    }
  });

  /* =====================
   TABLE ACTIONS
===================== */

  const handleView = (report) => {
    setViewReport(report);
  };


  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Progress Report?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/progress-reports/${id}`);

      Swal.fire({
        icon: "success",
        title: "Deleted",
        text: "Progress report has been removed",
        timer: 1500,
        showConfirmButton: false
      });

      loadReports();
    } catch (e) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Failed to delete report"
      });
    }
  };

  const [filters, setFilters] = useState({
    donorCode: "",
    createdBy: "",
    program: "",
  });

  const filteredReports = reports.filter(report => {
    // 🔹 Donor Code filter
    const donorMatch =
      !filters.donorCode ||
      report.donors?.some(d =>
        d.donor_code
          ?.toLowerCase()
          .includes(filters.donorCode.toLowerCase())
      );

    // 🔹 Created By filter
    const createdByMatch =
      !filters.createdBy ||
      report.user?.name
        ?.toLowerCase()
        .includes(filters.createdBy.toLowerCase());

    // 🔹 Program filter
    const programMatch =
      !filters.program ||
      report.program === filters.program;

    return donorMatch && createdByMatch && programMatch;
  });

  /* =====================
     LOAD DATA
  ====================== */
  const loadReports = async () => {
    const res = await api.get("/progress-reports");
    setReports(res.data);
  };

  const loadActivities = async () => {
    try {
      const res = await api.get("/activities");
      setActivities(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadReports();
    loadActivities();
  }, []);


  /* =====================
     FORM HANDLERS
  ====================== */
  const handleChange = (e) => {
    setForm(p => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleGenderChange = (f, v) => {
    setForm(p => ({
      ...p,
      attendance: {
        ...p.attendance,
        gender: { ...p.attendance.gender, [f]: v }
      }
    }));
  };

  const handleCommunityGroupChange = (f, v) => {
    setForm(p => ({
      ...p,
      attendance: {
        ...p.attendance,
        vulnerability: {
          ...p.attendance.vulnerability,
          community: {
            ...p.attendance.vulnerability.community,
            [f]: v
          }
        }
      }
    }));
  };

  const handleInstitutionalGroupChange = (f, v) => {
    setForm(p => ({
      ...p,
      attendance: {
        ...p.attendance,
        vulnerability: {
          ...p.attendance.vulnerability,
          institutional: {
            ...p.attendance.vulnerability.institutional,
            [f]: v
          }
        }
      }
    }));
  };

  /* =====================
   ACHIEVEMENTS
====================== */
  const addAchievement = () => {
    setForm(p => ({
      ...p,
      achievements: [...p.achievements, { year: "", description: "" }]
    }));
  };

  const updateAchievement = (index, field, value) => {
    const list = [...form.achievements];
    list[index][field] = value;
    setForm(p => ({ ...p, achievements: list }));
  };

  const removeAchievement = (index) => {
    setForm(p => ({
      ...p,
      achievements: p.achievements.filter((_, i) => i !== index)
    }));
  };

  const handleActivityChange = async (e) => {
    const activityId = e.target.value;

    setForm(prev => ({
      ...prev,
      activity_id: activityId,
      donors: []
    }));

    if (!activityId) return;

    try {
      const res = await api.get(`/activities/${activityId}`);

      const donors = res.data.donors || [];

      setForm(prev => ({
        ...prev,
        donors: donors.map(d => ({
          code: d.donor_code,
          remarks: ""
        }))
      }));
    } catch (err) {
      console.error(err);
    }
  };


  const updateDonorRemark = (index, value) => {
    const donors = [...form.donors];
    donors[index].remarks = value;
    setForm(prev => ({ ...prev, donors }));
  };


  /* =====================
     SUBMIT
  ====================== */
  const handleSubmit = async () => {
    setLoading(true);

    try {
      const fd = new FormData();

      fd.append("report_type", form.reportType);
      fd.append("activity_id", form.activity_id);
      fd.append("report_date", form.date);
      fd.append("status", form.status);
      fd.append("event_name", form.eventName);
      fd.append("program", form.program);
      fd.append("organizer", form.organizer);
      fd.append("notes", form.notes);
      fd.append("when", form.when);
      fd.append("where", form.where);
      fd.append("challenges", form.challeng);
      fd.append("lessons", form.learn);
      fd.append("solution", form.solution);
      fd.append("media_url", form.mediaUrl);

      fd.append("donors", JSON.stringify(form.donors));
      fd.append("achievements", JSON.stringify(form.achievements));
      fd.append("attendance", JSON.stringify(form.attendance));

      (form.images || []).forEach((f) => fd.append("files[]", f));
      (form.evidence || []).forEach((f) => fd.append("files[]", f));

      if (editingId) {
        // ✅ UPDATE
        await api.post(`/progress-reports/${editingId}?_method=PUT`, fd);

        Swal.fire({
          icon: "success",
          title: "Updated",
          text: "Progress report updated successfully",
          timer: 1500,
          showConfirmButton: false
        });
      } else {
        // ✅ CREATE
        await api.post("/progress-reports", fd);

        Swal.fire({
          icon: "success",
          title: "Created",
          text: "Progress report created successfully",
          timer: 1500,
          showConfirmButton: false
        });
      }

      setOpenForm(false);
      setEditingId(null);
      loadReports();

    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Error",
        text: "Something went wrong"
      });
    } finally {
      setLoading(false);
    }
  };


  const handleEdit = (report) => {
    setEditingId(report.id);

    const a = report.attendance || {};

    setForm({
      reportType: report.report_type,
      activity_id: report.activity_id ?? "",
      date: report.report_date,
      status: report.status,
      eventName: report.event_name ?? "",
      program: report.program ?? "",
      organizer: report.organizer ?? "",
      notes: report.notes ?? "",
      when: report.when ?? "",
      where: report.where ?? "",
      challeng: report.challenges ?? "",
      learn: report.lessons ?? "",
      solution: report.solution ?? "",
      mediaUrl: report.media_url ?? "",
      existingFiles: report.files || [],
      images: [],
      evidence: [],

      donors: report.donors?.map(d => ({
        code: d.donor_code,
        remarks: d.remarks ?? ""
      })) || [],

      achievements: report.achievements?.length
        ? report.achievements
        : [{ year: "", description: "" }],

      // ✅ NORMALIZED ATTENDANCE
      attendance: {
        gender: {
          male: a.male ?? 0,
          female: a.female ?? 0,
          other: a.other ?? 0,
        },
        vulnerability: {
          community: {
            lgbtqia: a.lgbtqia ?? 0,
            indigenous: a.indigenous ?? 0,
            pwd: a.pwd ?? 0,
            monks: a.monks ?? 0,
            youth: a.youth ?? 0,
            other: a.community_other ?? 0,
          },
          institutional: {
            organizations: a.organizations ?? 0,
            ministries: a.ministries ?? 0,
            communities: a.communities ?? 0,
            governments: a.governments ?? 0,
            other: a.institutional_other ?? 0,
          }
        }
      }
    });

    setOpenForm(true);
  };


  return (
    <div>
      <div className="bg-white p-6 rounded-xl shadow border flex justify-between">
        <div>
          <h2 className="text-3xl font-bold text-green-700">Progress Reporting</h2>
          <p className="text-gray-500">Record activity progress and results</p>
        </div>

        <button
          onClick={() => setOpenForm(true)}
          className="bg-green-600 text-white px-5 h-10 rounded-lg"
        >
          + Create
        </button>
      </div>

      {/* ===== FILTER (✔ CORRECT PLACE) ===== */}
      <ProgressFilter
        filters={filters}
        setFilters={setFilters}
      />

      <ProgressTable
        reports={filteredReports}
        currentUser={user}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />


      {openForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white w-full max-w-3xl rounded-2xl">
            <div className="flex justify-between p-4 border-b">
              <h3 className="flex items-center gap-2 text-green-600 font-semibold">
                <CheckCircle size={18} />
                {editingId ? "Edit Progress Report" : "New Progress Report"}
              </h3>
              <button
                onClick={() => {
                  setOpenForm(false);
                  setEditingId(null);
                }}
              >
                ✕</button>
            </div>

            <ProgressForm
              form={form}
              activities={activities}
              onChange={handleChange}
              handleActivityChange={handleActivityChange}
              handleGenderChange={handleGenderChange}
              handleCommunityGroupChange={handleCommunityGroupChange}
              handleInstitutionalGroupChange={handleInstitutionalGroupChange}
              handleImageChange={e => setForm(p => ({ ...p, images: [...e.target.files] }))}
              handleFileChange={e => setForm(p => ({ ...p, evidence: [...e.target.files] }))}
              handleMediaUrlChange={e => setForm(p => ({ ...p, mediaUrl: e.target.value }))}
              addAchievement={addAchievement}
              updateAchievement={updateAchievement}
              removeAchievement={removeAchievement}
              updateDonorRemark={updateDonorRemark}
              onSubmit={handleSubmit}
              onClose={() => setOpenForm(false)}
            />
          </div>
        </div>
      )}

      {viewReport && (
        <ProgressView
          report={viewReport}
          onClose={() => setViewReport(null)}
        />
      )}

    </div>
  );
}
