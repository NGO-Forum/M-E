import { useState, useEffect } from "react";
import { Plus } from "lucide-react";

import ProjectForm from "../components/projects/ProjectForm";
import ProjectTable from "../components/projects/ProjectTable";
import ProjectView from "../components/projects/ProjectView";
import FilterBar from "../components/projects/FilterBar";
import api from "../api/api";
import Swal from "sweetalert2";


export default function ProjectInformation() {
    const currentUser = JSON.parse(localStorage.getItem("user"));

    const emptyForm = {
        program: [],
        projectCode: "",
        projectName: "",
        projectStart: "",
        projectEnd: "",
        hasExtension: false,
        extensionStart: "",
        extensionEnd: "",
        projectGoal: "",
        projectFile: [],
        impactIndicators: [
            { indicator: "", baseline: "", targetYear: "", targetValue: "" }
        ],
        objectives: [
            {
                outcome: "",
                indicators: [
                    { indicator: "", baseline: "", targetYear: "", targetValue: "" }
                ]
            }
        ]
    };

    const loadProjects = async () => {
        const res = await api.get("/projects");
        setProjects(res.data);
    };

    useEffect(() => {
        loadProjects();
    }, []);

    const [projects, setProjects] = useState([]);
    const [form, setForm] = useState(emptyForm);

    const [showForm, setShowForm] = useState(false);
    const [editingIndex, setEditingIndex] = useState(null);

    const [filters, setFilters] = useState({
        program: "",
        projectCode: "",
        hasExtension: ""
    });

    const [selectedProject, setSelectedProject] = useState(null);
    const [showView, setShowView] = useState(false);

    const handleView = (project) => {
        setSelectedProject(project);
        setShowView(true);
    };

    /* =====================
        CRUD
    ===================== */

    const openCreate = () => {
        setForm(emptyForm);
        setEditingIndex(null);
        setShowForm(true);
    };

    const handleSave = async () => {

        const fd = new FormData();

        fd.append("projectCode", form.projectCode);
        fd.append("projectName", form.projectName);
        fd.append("projectGoal", form.projectGoal);
        fd.append("projectStart", form.projectStart);
        fd.append("projectEnd", form.projectEnd);
        fd.append("hasExtension", form.hasExtension ? 1 : 0);
        fd.append("extensionStart", form.extensionStart || "");
        fd.append("extensionEnd", form.extensionEnd || "");


        fd.append("program", JSON.stringify(form.program));
        fd.append("impactIndicators", JSON.stringify(form.impactIndicators));
        fd.append("objectives", JSON.stringify(form.objectives));

        (form.projectFile || []).forEach((f) => {
            fd.append("projectFile", f); // ✅ IMPORTANT
        });

        try {
            if (editingIndex !== null) {
                await api.post(`/projects/${editingIndex}?_method=PUT`, fd, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            } else {
                await api.post("/projects", fd, {
                    headers: { "Content-Type": "multipart/form-data" },
                });
            }

            loadProjects();
            setShowForm(false);

        } catch (err) {
            console.error(err.response?.data);
            alert("Failed to save project");
        }
    };


    const handleEdit = (projects) => {

        const p = projects;

        setForm({
            program: p.programs?.map(pr => pr.name) || [],

            projectCode: p.project_code || "",
            projectName: p.project_name || "",
            projectGoal: p.project_goal || "",

            projectStart: p.project_start || "",
            projectEnd: p.project_end || "",

            hasExtension: Boolean(p.has_extension),
            extensionStart: p.extension_start || "",
            extensionEnd: p.extension_end || "",

            impactIndicators: p.impact_indicators?.map(i => ({
                indicator: i.indicator || "",
                baseline: i.baseline || "",
                targetYear: i.target_year || "",
                targetValue: i.target_value || ""
            })) || [],

            objectives: p.objectives?.map(o => ({
                outcome: o.outcome || "",
                indicators: o.indicators?.map(ind => ({
                    indicator: ind.indicator || "",
                    baseline: ind.baseline || "",
                    targetYear: ind.target_year || "",
                    targetValue: ind.target_value || ""
                })) || []
            })) || [],

            files: p.files || [],
            projectFile: []
        });

        setEditingIndex(p.id);
        setShowForm(true);
    };



    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: "Are you sure?",
            text: "This project will be permanently deleted!",
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626", // red
            cancelButtonColor: "#6b7280",  // gray
            confirmButtonText: "Yes, delete it",
            cancelButtonText: "Cancel",
        });

        if (!result.isConfirmed) return;

        try {
            await api.delete(`/projects/${id}`);
            await loadProjects();

            Swal.fire({
                icon: "success",
                title: "Deleted!",
                text: "Project has been deleted.",
                timer: 1500,
                showConfirmButton: false,
            });

        } catch (err) {
            Swal.fire({
                icon: "error",
                title: "Failed",
                text: "Unable to delete project.",
            });
        }
    };




    /* =====================
        FILTER
    ===================== */

    const filteredProjects = projects.filter(p => {

        const programMatch =
            filters.program === "" ||
            p.programs?.some(pr => pr.name === filters.program);

        const codeMatch =
            filters.projectCode === "" ||
            p.project_code
                ?.toLowerCase()
                .includes(filters.projectCode.toLowerCase());

        const extensionMatch =
            filters.hasExtension === "" ||
            String(p.has_extension) === filters.hasExtension;

        return programMatch && codeMatch && extensionMatch;
    });


    /* =====================
       INDICATORS
    ===================== */

    const addImpactIndicator = () => {
        setForm(prev => ({
            ...prev,
            impactIndicators: [
                ...prev.impactIndicators,
                { indicator: "", baseline: "", targetYear: "", targetValue: "" }
            ]
        }));
    };

    const updateImpactIndicator = (i, field, value) => {
        const updated = [...form.impactIndicators];
        updated[i][field] = value;
        setForm(prev => ({ ...prev, impactIndicators: updated }));
    };

    const removeImpactIndicator = (i) => {
        setForm(prev => ({
            ...prev,
            impactIndicators: prev.impactIndicators.filter((_, index) => index !== i)
        }));
    };

    /* =====================
       OBJECTIVES
    ===================== */

    const addObjective = () => {
        setForm(prev => ({
            ...prev,
            objectives: [
                ...prev.objectives,
                {
                    outcome: "",
                    indicators: [
                        { indicator: "", baseline: "", targetYear: "", targetValue: "" }
                    ]
                }
            ]
        }));
    };

    const updateObjectiveOutcome = (i, value) => {
        const updated = [...form.objectives];
        updated[i].outcome = value;
        setForm(prev => ({ ...prev, objectives: updated }));
    };

    const updateObjectiveIndicator = (obj, ind, field, value) => {
        const updated = [...form.objectives];
        updated[obj].indicators[ind][field] = value;
        setForm(prev => ({ ...prev, objectives: updated }));
    };

    const removeObjective = (i) => {
        setForm(prev => ({
            ...prev,
            objectives: prev.objectives.filter((_, index) => index !== i)
        }));
    };

    const removeObjectiveIndicator = (obj, ind) => {
        const updated = [...form.objectives];
        updated[obj].indicators =
            updated[obj].indicators.filter((_, i) => i !== ind);

        setForm(prev => ({ ...prev, objectives: updated }));
    };

    /* =====================
       FILE
    ===================== */

    const handleFileChange = (e) => {
        setForm((prev) => ({
            ...prev,
            projectFile: Array.from(e.target.files || []),
        }));
    };

    /* =====================
       UI
    ===================== */

    return (
        <div className="max-w-full mx-auto">

            {/* HEADER */}
            <div className="bg-white p-6 rounded-xl shadow border flex justify-between">

                <div>
                    <h2 className="text-3xl font-bold text-green-700">
                        Project Information
                    </h2>
                    <p className="text-sm text-gray-500">
                        Manage project profiles and timelines
                    </p>
                </div>

                <button
                    onClick={openCreate}
                    className="flex items-center gap-2 bg-green-600 text-white px-5 h-10 mt-2 rounded-lg"
                >
                    <Plus size={18} />
                    Create
                </button>

            </div>

            <FilterBar filters={filters} setFilters={setFilters} />

            <ProjectTable
                projects={filteredProjects}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onView={handleView}
                currentUser={currentUser}
            />

            {showView && selectedProject && (
                <ProjectView
                    project={selectedProject}
                    onClose={() => setShowView(false)}
                />
            )}

            {showForm && (
                <ProjectForm
                    form={form}
                    setForm={setForm}
                    onClose={() => setShowForm(false)}
                    onSave={handleSave}
                    isEdit={editingIndex !== null}

                    addImpactIndicator={addImpactIndicator}
                    updateImpactIndicator={updateImpactIndicator}
                    removeImpactIndicator={removeImpactIndicator}

                    addObjective={addObjective}
                    updateObjectiveOutcome={updateObjectiveOutcome}
                    updateObjectiveIndicator={updateObjectiveIndicator}
                    removeObjective={removeObjective}
                    removeObjectiveIndicator={removeObjectiveIndicator}

                    handleFileChange={handleFileChange}
                />
            )}

        </div>
    );
}
