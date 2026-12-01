
import {
  Upload,
  BrainCircuit,
  BriefcaseBusiness,
  ArrowRight,
} from "lucide-react";

const actions = [
  {
    title: "Analyze Resume",
    description: "Discover your skills and improvement areas.",
    icon: Upload,
    color: "bg-violet-100 text-violet-600",
  },
  {
    title: "Start AI Interview",
    description: "Practice with personalized interview questions.",
    icon: BrainCircuit,
    color: "bg-blue-100 text-blue-600",
  },
  {
    title: "Add Job Description",
    description: "Match your profile with a target job.",
    icon: BriefcaseBusiness,
    color: "bg-emerald-100 text-emerald-600",
  },
];

function QuickActions() {
  return (
    <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
      <h3 className="text-lg font-bold text-slate-800">Quick Actions</h3>
      <p className="mt-1 text-sm text-slate-400">
        Continue your interview preparation.
      </p>

      <div className="mt-6 space-y-4">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <button
              key={action.title}
              className="flex w-full items-center gap-4 rounded-xl border border-slate-100 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50/40"
            >
              <div className={`rounded-xl p-3 ${action.color}`}>
                <Icon size={21} />
              </div>

              <div className="flex-1">
                <h4 className="text-sm font-semibold text-slate-800">
                  {action.title}
                </h4>
                <p className="mt-1 text-xs leading-5 text-slate-400">
                  {action.description}
                </p>
              </div>

              <ArrowRight size={18} className="text-slate-400" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default QuickActions;
