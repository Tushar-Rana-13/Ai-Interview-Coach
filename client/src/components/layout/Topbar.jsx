
import { Bell, Search, ChevronDown } from "lucide-react";

function Topbar() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-slate-100 bg-white px-8">
      <div>
        <p className="text-sm text-slate-400">Workspace / Dashboard</p>
        <h2 className="text-lg font-bold text-slate-800">
          Overview
        </h2>
      </div>

      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2 rounded-xl bg-slate-50 px-4 py-2.5 md:flex">
          <Search size={18} className="text-slate-400" />
          <input
            placeholder="Search anything..."
            className="w-44 bg-transparent text-sm outline-none placeholder:text-slate-400"
          />
        </div>

        <button className="relative rounded-xl p-2.5 text-slate-500 hover:bg-slate-50">
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
            T
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-semibold text-slate-800">
              My Account
            </p>
            <p className="text-xs text-slate-400">Candidate</p>
          </div>

          <ChevronDown size={16} className="text-slate-400" />
        </div>
      </div>
    </header>
  );
}

export default Topbar;
