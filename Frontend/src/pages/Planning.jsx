import { useState, useEffect } from "react";
import api from "../api/api";
import { Plus } from "lucide-react";
import Swal from "sweetalert2";

import PlanningFilter from "../components/planning/PlaningFilter";
import PlanningView from "../components/planning/PlanningView";
import PlanningForm from "../components/planning/PlanningForm";
import PlanningTable from "../components/planning/PlanningTable";

/* ============================
   EMPTY FORM (IMPORTANT)
============================ */
const emptyForm = {
  program_id: "",
  project_id: "",
  donorName: "",
  budgetCode: "",
  projectGoal: "",
  start: "",
  end: "",
  planned: "",
  annual: "",
  component: "",
  donors: [{ code: "", amount: "" }],
  targets: [{ description: "" }],
  yearlyTargets: [{ year: "", target: "" }],
};


export default function Planning() {
  const COMPONENTS = [
    { value: "COMPONENT1", label: "COMPONENT1: Capacity Building (Training, exposure visit, awareness raising)" },
    { value: "COMPONENT2", label: "COMPONENT2: Coordination & Coalition (Networking, CSO consultation)" },
    { value: "COMPONENT3", label: "COMPONENT3: Research & Documentation (Case studies, data analysis)" },
    { value: "COMPONENT4", label: "COMPONENT4: Dialogue & Engagement (Forum, government, media)" },
    { value: "COMPONENT5", label: "COMPONENT5: Other Activities (Press conference, campaign)" },
  ];

  /* ============================
     STATE
  ============================ */
  const [open, setOpen] = useState(false);
  const [activities, setActivities] = useState([]);
  const [programs, setPrograms] = useState([]);
  const [projects, setProjects] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [viewingActivity, setViewingActivity] = useState(null);

  const user = JSON.parse(localStorage.getItem("user"));

  const [filters, setFilters] = useState({
    name: "",
    donor: "",
    project: "",
    program: "",
  });


  /* ============================
     LOAD DATA
  ============================ */
  const loadActivities = async () => {
    try {
      const [a, p, pr] = await Promise.all([
        api.get("/activities"),
        api.get("/programs"),
        api.get("/projects"),
      ]);

      setActivities(a.data);
      setPrograms(p.data);
      setProjects(pr.data);
    } catch (err) {
      console.error("API error:", err);
    }
  };

  useEffect(() => {
    loadActivities();
  }, []);

  /* ============================
     FORM HANDLERS
  ============================ */
  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      program_id: form.program_id,
      project_id: form.project_id,
      donorName: form.donorName,
      budgetCode: form.budgetCode,
      projectGoal: form.projectGoal,
      start: form.start,
      end: form.end,
      planned: Number(form.planned),
      annual: Number(form.annual),
      component: form.component,
      donors: form.donors,
      targets: form.targets,
      yearlyTargets: form.yearlyTargets,
    };

    try {
      if (editingId) {
        // ✅ UPDATE
        await api.put(`/activities/${editingId}`, payload);
      } else {
        // ✅ CREATE
        await api.post("/activities", payload);
        Swal.fire({
          icon: "success",
          title: "Created",
          text: "Activity Plane created successfully",
          timer: 1500,
          showConfirmButton: false
        });
      }

      await loadActivities();
      setForm(emptyForm);
      setEditingId(null);
      setOpen(false);

    } catch (err) {
      console.error(err.response?.data || err);
      alert("Failed to save activity");
    }
  };


  const handleEdit = (activity) => {
    setForm({
      program_id: activity.program_id,
      project_id: activity.project_id,
      donorName: activity.donor_name || "",
      budgetCode: activity.budget_code || "",
      projectGoal: activity.project_goal || "",
      start: activity.start_date || "",
      end: activity.end_date || "",
      planned: activity.planned_budget || "",
      annual: activity.annual_budget || "",
      component: activity.component || "",
      donors: activity.donors?.length
        ? activity.donors.map(d => ({
          code: d.donor_code,   // 🔥 map correctly
          amount: d.amount,
        }))
        : [{ code: "", amount: "" }],

      targets: activity.targets?.length
        ? activity.targets
        : [{ description: "" }],
      yearlyTargets: activity.yearly_targets?.length
        ? activity.yearly_targets
        : [{ year: "", target: "" }],
    });

    setEditingId(activity.id);
    setOpen(true);
  };


  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete Activity Plane?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626", // red
      cancelButtonColor: "#9ca3af",  // gray
      confirmButtonText: "Yes, delete it",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/activities/${id}`);

      await Swal.fire({
        icon: "success",
        title: "Deleted!",
        text: "Activity has been deleted.",
        timer: 1500,
        showConfirmButton: false,
      });

      await loadActivities();
    } catch (err) {
      console.error(err.response?.data || err);

      Swal.fire({
        icon: "error",
        title: "Oops...",
        text: "Failed to delete activity!",
      });
    }
  };


  const handleView = (activity) => {
    setViewingActivity(activity);
  };


  /* ============================
     FILTER HANDLER
  ============================ */
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  /* ============================
     DONORS
  ============================ */
  const addDonor = () =>
    setForm(p => ({
      ...p,
      donors: [...p.donors, { code: "", amount: "" }],
    }));

  const updateDonor = (i, field, value) => {
    const donors = [...form.donors];
    donors[i][field] = value;
    setForm(p => ({ ...p, donors }));
  };

  const removeDonor = (i) =>
    setForm(p => ({
      ...p,
      donors: p.donors.filter((_, index) => index !== i),
    }));

  /* ============================
     TARGETS
  ============================ */
  const addTarget = () =>
    setForm(p => ({
      ...p,
      targets: [...p.targets, { description: "" }],
    }));

  const updateTarget = (i, value) => {
    const targets = [...form.targets];
    targets[i].description = value;
    setForm(p => ({ ...p, targets }));
  };

  const removeTarget = (i) =>
    setForm(p => ({
      ...p,
      targets: p.targets.filter((_, index) => index !== i),
    }));

  /* ============================
     YEARLY TARGETS
  ============================ */
  const addYearlyTarget = () =>
    setForm(p => ({
      ...p,
      yearlyTargets: [...p.yearlyTargets, { year: "", target: "" }],
    }));

  const updateYearlyTarget = (i, field, value) => {
    const yearlyTargets = [...form.yearlyTargets];
    yearlyTargets[i][field] = value;
    setForm(p => ({ ...p, yearlyTargets }));
  };

  const removeYearlyTarget = (i) =>
    setForm(p => ({
      ...p,
      yearlyTargets: p.yearlyTargets.filter((_, index) => index !== i),
    }));

  /* ============================
     FILTERED DATA
  ============================ */
  const filteredActivities = activities.filter(a => {
    // ACTIVITY (search text)
    const nameMatch =
      filters.name === "" ||
      a.project_goal
        ?.toLowerCase()
        .includes(filters.name.toLowerCase());

    // DONOR (search donor code)
    const donorMatch =
      filters.donor === "" ||
      a.donors?.some(d =>
        d.code?.toLowerCase().includes(filters.donor.toLowerCase())
      );

    // PROJECT CODE
    const projectMatch =
      filters.project === "" ||
      a.project?.project_code
        ?.toLowerCase()
        .includes(filters.project.toLowerCase());

    // PROGRAM NAME (dropdown)
    const programMatch =
      filters.program === "" ||
      a.program?.name === filters.program;

    return nameMatch && donorMatch && projectMatch && programMatch;
  });

  /* ============================
     UI
  ============================ */

  return (
    <div>

      {/* HEADER */}
      <div className="bg-white p-6 rounded-xl shadow border flex justify-between">
        <div>
          <h2 className="text-3xl font-bold text-green-700">
            Planning Activities
          </h2>
          <p className="text-sm text-gray-500">
            Manage and organize planned project activities
          </p>
        </div>

        <button
          onClick={() => setOpen(true)}
          className="bg-green-600 text-white px-5 h-10 rounded-xl flex items-center gap-2"
        >
          <Plus size={18} />
          Create
        </button>
      </div>

      {/* FILTER */}
      <PlanningFilter
        filters={filters}
        onChange={handleFilterChange}
        programs={programs}
        components={COMPONENTS}
        onReset={() =>
          setFilters({
            projectGoal: "",
            program: "",
            component: "",
          })
        }
      />

      {/* TABLE */}
      <PlanningTable
        activities={filteredActivities}
        currentUser={user}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onView={handleView}
      />

      {/* MODAL */}
      {open && (
        <PlanningForm
          form={form}
          editingId={editingId}
          onChange={handleChange}
          onSubmit={handleSubmit}

          programs={programs}
          projects={projects}

          updateDonor={updateDonor}
          addDonor={addDonor}
          removeDonor={removeDonor}

          updateTarget={updateTarget}
          addTarget={addTarget}
          removeTarget={removeTarget}

          updateYearlyTarget={updateYearlyTarget}
          addYearlyTarget={addYearlyTarget}
          removeYearlyTarget={removeYearlyTarget}

          components={COMPONENTS}
          onClose={() => setOpen(false)}
        />
      )}

      {viewingActivity && (
        <PlanningView
          activity={viewingActivity}
          onClose={() => setViewingActivity(null)}
        />
      )}

    </div>
  );
}
