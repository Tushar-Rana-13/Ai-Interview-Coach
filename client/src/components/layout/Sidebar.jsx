
import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  BrainCircuit,
  History,
  Settings,
  LogOut,
  Sparkles,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navigation = [
  { name: "Dashboard", icon: LayoutDashboard, active: true },
  { name: "My Resume", icon: FileText },
  { name: "Job Descriptions", icon: BriefcaseBusiness },
  { name: "AI Interviews", icon: BrainCircuit },
  { name: "Interview History", icon: History },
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
    <aside className="fixed left-0 top-0 z-20 flex h-screen w-64 flex-col border-r border-slate-100 bg-white px-5 py-6">
      <div className="mb-10 flex items-center gap-3 px-2">
        <div className="rounded-xl bg-indigo-600 p-2.5 text-white">
          <BrainCircuit size={23} />
        </div>
        <span className="text-xl font-bold">
          Interview<span className="text-indigo-600">Coach</span>
        </span>
      </div>

      <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
        Workspace
      </p>

      <nav className="space-y-2">
        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <button
              key={item.name}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                item.active
                  ? "bg-indigo-50 text-indigo-700"
                  : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon size={19} />
              {item.name}
            </button>
          );
        })}
      </nav>

      <div className="mt-auto">
        <div className="mb-5 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 p-4 text-white">
          <Sparkles size={20} />
          <h3 className="mt-3 font-semibold">Ready to improve?</h3>
          <p className="mt-1 text-xs leading-5 text-indigo-100">
            Practice regularly to become interview-ready.
          </p>
        </div>

        <button className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 hover:bg-slate-50">
          <Settings size={19} />
          Settings
        </button>

        <button 
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-slate-500 hover:bg-slate-50"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
