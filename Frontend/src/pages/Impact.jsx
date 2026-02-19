import { useEffect, useState } from "react";
import api from "../api/api";
import ImpactForm from "../components/impact/ImpactForm";
import ImpactTable from "../components/impact/ImpactTable";
import ImpactFilter from "../components/impact/ImpactFilter";
import ImpactView from "../components/impact/ImpactViewDetail";

export default function Impact() {

    const currentUser = JSON.parse(localStorage.getItem("user"));

    const [openForm, setOpenForm] = useState(false);
    const [reports, setReports] = useState([]);
    const [selected, setSelected] = useState(null);
    const [openView, setOpenView] = useState(false);


    const handleDelete = async (id) => {
        try {
            await api.delete(`/impact-reports/${id}`);
            fetchReports();
        } catch (err) {
            console.error(err);
        }
    };

    const [filters, setFilters] = useState({
        program: "",
        projectCode: ""
    });

    const fetchReports = async () => {
        try {
            const res = await api.get("/impact-reports");
            setReports(res.data);
        } catch (err) {
            console.error("GET ERROR:", err.response?.data || err);
        }
    };

    useEffect(() => {
        fetchReports();
    }, []);

    const filteredReports = reports.filter(r => {

        const matchProgram =
            !filters.program ||
            r.program?.name === filters.program;

        const matchProject =
            !filters.projectCode ||
            r.project?.project_code
                ?.toLowerCase()
                .includes(filters.projectCode.toLowerCase());

        return matchProgram && matchProject;
    });




    return (
        <div>

            {/* HEADER */}
            <div className="bg-white p-6 rounded-xl shadow border flex justify-between">
                <h2 className="text-3xl text-green-600 font-bold">
                    Project Impact & Outcome Reporting
                </h2>

                <button
                    onClick={() => {
                        setSelected(null);
                        setOpenForm(true);
                    }}
                    className="bg-green-600 text-white px-5 py-2 rounded-lg"
                >
                    + Create
                </button>
            </div>

            {/* FILTER */}
            <ImpactFilter
                filters={filters}
                setFilters={setFilters}
            />

            {/* VIEW MODAL */}
            {openView && (
                <ImpactView
                    report={selected}
                    onClose={() => {
                        setOpenView(false);
                        setSelected(null);
                    }}
                />
            )}


            {/* TABLE */}
            <ImpactTable
                data={filteredReports}
                currentUser={currentUser}
                onEdit={(report) => {
                    setSelected(report);
                    setOpenForm(true);
                }}
                onDelete={handleDelete}
                onView={(report) => {
                    setSelected(report);
                    setOpenView(true);
                }}

            />

            {/* MODAL FORM */}
            {openForm && (
                <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
                    <div className="bg-white w-full max-w-5xl rounded-xl">

                        <ImpactForm
                            report={selected}
                            onClose={() => {
                                setOpenForm(false);
                                setSelected(null);
                            }}
                            onSubmit={() => {
                                fetchReports();
                                setOpenForm(false);
                                setSelected(null);
                            }}
                        />


                    </div>
                </div>
            )}

        </div>
    );
}
