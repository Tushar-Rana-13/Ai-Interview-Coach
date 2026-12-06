
import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  BrainCircuit,
  History,
  Settings,
  LogOut,
  Sparkles,
  Target,
} from "lucide-react";

import { useNavigate, NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
  { name: "My Resume", icon: FileText, path: "/resume" },
  { name: "Job Descriptions", icon: BriefcaseBusiness, path: "/job-descriptions" },
  { name: "Match Analysis", icon: Target, path: "/match-analysis" },
  { name: "AI Interviews", icon: BrainCircuit, path: "/interviews/new" },
  { name: "Interview History", icon: History, path: "/interviews" },
];

function Sidebar() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-56 flex-col border-r border-slate-100 bg-white px-3 py-5">
      {/* Logo */}
      <div className="mb-9 flex items-center gap-2.5 px-2">
        <div className="shrink-0 rounded-xl bg-indigo-600 p-2 text-white">
          <BrainCircuit size={21} />
        </div>

        <span className="whitespace-nowrap text-lg font-bold">
          Interview<span className="text-indigo-600">Coach</span>
        </span>
      </div>

      {/* Navigation */}
      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="space-y-1.5">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                }`
              }
            >
              <Icon size={18} className="shrink-0" />
              <span className="truncate">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="mt-auto">
        <div className="mb-4 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 p-3.5 text-white">
          <Sparkles size={19} />

          <h3 className="mt-2.5 text-sm font-semibold">
            Ready to improve?
          </h3>

          <p className="mt-1 text-xs leading-5 text-indigo-100">
            Practice regularly to become interview-ready.
          </p>
        </div>

        <button
          onClick={() => navigate("/settings")}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-50"
        >
          <Settings size={18} />
          Settings
        </button>

        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-slate-500 hover:bg-slate-50"
        >
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
