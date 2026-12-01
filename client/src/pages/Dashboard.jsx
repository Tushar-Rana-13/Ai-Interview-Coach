
import {
  BrainCircuit,
  FileCheck,
  Trophy,
  Target,
  ArrowRight,
} from "lucide-react";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";
import StatCard from "../components/dashboard/StatCard";
import QuickActions from "../components/dashboard/QuickActions";
import RecentInterviews from "../components/dashboard/RecentInterviews";

function Dashboard() {
  return (
    <div className="min-h-screen bg-[#F8F9FD]">
      <Sidebar />

      <div className="min-h-screen md:ml-64">
        <Topbar />

        <main className="space-y-8 p-6 md:p-8">
          <section className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-indigo-600">
                Monday motivation ✨
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Welcome back, Tushar!
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Here's your interview preparation overview.
              </p>
            </div>

            <button className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">
              Start Interview
              <ArrowRight size={17} />
            </button>
          </section>

          <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              title="Total Interviews"
              value="12"
              description="Practice sessions completed"
              icon={BrainCircuit}
              color="bg-indigo-100 text-indigo-600"
            />

            <StatCard
              title="Average Score"
              value="8.2/10"
              description="Your average performance"
              icon={Trophy}
              color="bg-amber-100 text-amber-600"
            />

            <StatCard
              title="Resume Status"
              value="Ready"
              description="Your profile is analyzed"
              icon={FileCheck}
              color="bg-emerald-100 text-emerald-600"
            />

            <StatCard
              title="Readiness"
              value="82%"
              description="Based on practice performance"
              icon={Target}
              color="bg-violet-100 text-violet-600"
            />
          </section>

          <section className="grid items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
            <RecentInterviews />
            <QuickActions />
          </section>

          <section className="rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-7 text-white shadow-lg shadow-indigo-200">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <div>
                <p className="text-sm font-medium text-indigo-100">
                  Your next step
                </p>

                <h2 className="mt-2 text-2xl font-bold">
                  Every interview makes you better.
                </h2>

                <p className="mt-2 text-sm text-indigo-100">
                  Keep practicing and build confidence for your next opportunity.
                </p>
              </div>

              <BrainCircuit size={58} className="text-indigo-200" />
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

export default Dashboard;
