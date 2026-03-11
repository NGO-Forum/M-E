import { useState } from "react";
import {
    LayoutDashboard,
    ClipboardList,
    TrendingUp,
    BarChart3,
    Users,
    FileText,
    UserCog,
    Settings,
    Menu,
    Power,
    User,
    Goal,
    ClipboardCheck,
    ChevronDown,
    ChevronRight,
    Landmark
} from "lucide-react";
import api from "../api/api";

export default function Sidebar({ activeTab, setActiveTab }) {
    const [open, setOpen] = useState(true);
    const [openReports, setOpenReports] = useState(false);

    // 🔐 Get logged-in user
    const user = JSON.parse(localStorage.getItem("user"));
    const role = user?.role;

    const isReportsActive = String(activeTab || "").startsWith("reports");

    // 🚪 Logout
    const handleLogout = async () => {
        try {
            await api.post("/logout");
        } catch (e) {
            // ignore error if token expired
        } finally {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.location.href = "/login";
        }
    };

    // 📋 Menu config with role access
    const menus = [
        { key: "dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "manager", "employee"] },
        { key: "projectinformation", label: "Project Information", icon: ClipboardCheck, roles: ["admin", "manager"] },
        { key: "planning", label: "Activity Planning", icon: ClipboardList, roles: ["admin", "manager", "employee"] },
        { key: "progress", label: "Activity Reporting", icon: TrendingUp, roles: ["admin", "manager", "employee"] },
        { key: "impactOutcome", label: "Impact & Outcome", icon: Goal, roles: ["admin", "manager"] },
        { key: "financialStatement", label: "Financial Statement", icon: Landmark, roles: ["admin", "manager"] },
        { key: "indicators", label: "Indicators", icon: BarChart3, roles: ["admin", "manager", "employee"] },
        { key: "beneficiaries", label: "Beneficiaries", icon: Users, roles: ["admin", "manager", "employee"] },

        // ✅ Reports group
        {
            key: "reports",
            label: "Reports Extraction",
            icon: FileText,
            roles: ["admin", "manager", "employee"],
            children: [
                { key: "reportsCustom", label: "Customized Report", icon: ClipboardList },
                { key: "reportsAnnual", label: "NGOF Annual Report", icon: FileText },
                { key: "resultFramwork", label: "Result Framwork", icon: ClipboardCheck },
            ],
        },

        // 🔐 Admin only
        { key: "users", label: "Users", icon: UserCog, roles: ["admin", "manager"] },

        { key: "settings", label: "Settings", icon: Settings, roles: ["admin"] },
    ];

    return (
        <aside
            className={`${open ? "w-64" : "w-18"} bg-green-900 text-white flex flex-col transition-all duration-300`}
        >
            {/* Header */}
            <div className="p-4 flex items-center justify-between border-b border-green-700">
                {open && <span className="font-bold ml-2">NGOF M&E System</span>}

                <button
                    onClick={() => setOpen(!open)}
                    className="p-2 rounded hover:bg-green-600 transition"
                    title="Toggle sidebar"
                >
                    <Menu size={20} />
                </button>
            </div>

            {/* Menu */}
            <nav className="flex-1 p-2 space-y-1 overflow-auto h-[90vh] small-scrollbar">
                {menus
                    .filter(item => item.roles.includes(role))
                    .map((item) => {
                        const Icon = item.icon;

                        if (item.key === "reports") {
                            return (
                                <div key={item.key}>
                                    <button
                                        onClick={() => setOpenReports((v) => !v)}
                                        className={`w-full flex items-center justify-between ${open ? "px-4" : "px-2"} py-3 rounded-lg transition ${(isReportsActive || openReports) ? "bg-green-600" : "hover:bg-green-600"
                                            }`}
                                    >
                                        <div className="flex items-center gap-3">
                                            <Icon size={20} />
                                            {open && <span>{item.label}</span>}
                                        </div>

                                        {/* ✅ show icon always */}
                                        <div className="flex-shrink-0">
                                            {openReports
                                                ? <ChevronDown size={18} className="text-white" />
                                                : <ChevronRight size={18} className="text-white" />
                                            }
                                        </div>
                                    </button>

                                    {/* children */}
                                    {openReports && (
                                        <div className={`${open ? "ml-10" : "ml-0"} mt-1 space-y-1`}>
                                            {item.children.map((child) => {
                                                const ChildIcon = child.icon;

                                                return (
                                                    <button
                                                        key={child.key}
                                                        onClick={() => {
                                                            setActiveTab(child.key);
                                                            setOpenReports(true);
                                                        }}
                                                        className={`w-full flex items-center gap-2 text-left px-3 py-2 rounded-lg text-sm transition ${activeTab === child.key ? "bg-green-700" : "hover:bg-green-700"
                                                            }`}
                                                    >
                                                        {ChildIcon && <ChildIcon size={16} className="text-white" />}
                                                        <span>{open ? child.label : child.label.slice(0, 2)}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            );
                        }


                        return (
                            <button
                                key={item.key}
                                onClick={() => {
                                    setActiveTab(item.key);
                                    setOpenReports(false);
                                }}
                                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition ${activeTab === item.key ? "bg-green-600" : "hover:bg-green-600"
                                    }`}
                            >
                                <Icon size={20} />
                                {open && <span>{item.label}</span>}
                            </button>
                        );
                    })}
            </nav>

            {/* Footer */}
            <div className="p-4 border-t border-green-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm">
                    <User size={18} />
                    {open && (
                        <strong>
                            {user?.name}
                        </strong>
                    )}
                </div>

                {open && (
                    <button
                        onClick={handleLogout}
                        className="p-2 rounded bg-red-600 hover:bg-red-800 transition"
                        title="Logout"
                    >
                        <Power size={18} />
                    </button>
                )}
            </div>
        </aside>
    );
}
