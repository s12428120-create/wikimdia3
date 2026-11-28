import { Link, useLocation } from "react-router-dom";
import { Activity } from "lucide-react";

export default function DashboardLayout({ children }) {
  const { pathname } = useLocation();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white md:block">
        <div className="px-6 py-5">
          <p className="text-lg font-bold text-slate-900">Wikipedia Monitor</p>
        </div>
        <nav className="space-y-1 px-3">
          <Link
            to="/live-activity"
            className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
              pathname === "/live-activity"
                ? "bg-blue-50 text-blue-700"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            <Activity className="h-4 w-4" aria-hidden="true" />
            Live Activity
          </Link>
        </nav>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-b border-slate-200 bg-white px-6 py-4 md:hidden">
          <p className="font-bold text-slate-900">Wikipedia Monitor</p>
        </header>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}