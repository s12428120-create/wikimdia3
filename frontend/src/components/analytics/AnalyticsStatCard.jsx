import Icon from "./Icon";

const ACCENTS = {
  blue: { bar: "border-t-blue-500", icon: "bg-blue-50 text-blue-600" },
  green: { bar: "border-t-emerald-500", icon: "bg-emerald-50 text-emerald-600" },
  purple: { bar: "border-t-violet-500", icon: "bg-violet-50 text-violet-600" },
  orange: { bar: "border-t-amber-500", icon: "bg-amber-50 text-amber-600" },
};

export default function AnalyticsStatCard({ title, value, description, icon, accent = "blue", children }) {
  const a = ACCENTS[accent];
  return (
    <div className={`rounded-xl border border-t-4 border-slate-200 bg-white p-5 shadow-sm ${a.bar}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 truncate text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${a.icon}`}>
          <Icon name={icon} />
        </div>
      </div>
      {children}
      <p className="mt-4 text-sm text-slate-400">{description}</p>
    </div>
  );
}