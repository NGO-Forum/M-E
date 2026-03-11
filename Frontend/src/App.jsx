import { useState } from "react";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Planning from "./pages/Planning";
import Progress from "./pages/Progress";
import Indicators from "./pages/Indicators";
import Beneficiaries from "./pages/Beneficiaries";
import ReportAnnual from "./pages/ReportAnnual";
import ReportCustom from "./pages/ReportCustom";
import ResultFramwork from "./pages/ResultFramwork";
import Users from "./pages/Users";
import Settings from "./pages/Settings";
import ProjectInformation from "./pages/ProjectInformation";
import ImpactOutcome from "./pages/Impact";
import FinancialStatement from "./pages/financialStatement";

import Login from "./auth/Login";
import ForgotPassword from "./auth/ForgotPassword";
import ResetPassword from "./auth/ResetPassword";

import { isLoggedIn } from "./auth/auth";

export default function App() {
  // 🔎 Read current URL path
  const path = window.location.pathname;

  // Dashboard tab state
  const [activeTab, setActiveTab] = useState("dashboard");

  // Auth page state based on URL (IMPORTANT)
  const [authPage, setAuthPage] = useState(() => {
    if (path === "/reset-password") return "reset";
    if (path === "/forgot-password") return "forgot";
    return "login";
  });

  // 🔐 NOT LOGGED IN → AUTH PAGES
  if (!isLoggedIn()) {
    if (authPage === "forgot") {
      return <ForgotPassword goLogin={() => setAuthPage("login")} />;
    }

    if (authPage === "reset") {
      return <ResetPassword goLogin={() => setAuthPage("login")} />;
    }

    return <Login goForgot={() => setAuthPage("forgot")} />;
  }

  // ✅ LOGGED IN → DASHBOARD
  const pages = {
    dashboard: <Dashboard />,
    projectinformation: <ProjectInformation />,
    planning: <Planning />,
    impactOutcome: <ImpactOutcome />,
    financialStatement: <FinancialStatement />,
    progress: <Progress />,
    indicators: <Indicators />,
    beneficiaries: <Beneficiaries />,
    reportsCustom: <ReportCustom />,
    reportsAnnual: <ReportAnnual />,
    resultFramwork: <ResultFramwork />,
    users: <Users />,
    settings: <Settings />,
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 p-4 overflow-auto">
        {pages[activeTab]}
      </main>
    </div>
  );
}
