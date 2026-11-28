const accentStyles = {
  blue: {
    iconWrapper: "bg-blue-50 text-blue-600",
    bar: "bg-blue-500",
  },
  emerald: {
    iconWrapper: "bg-emerald-50 text-emerald-600",
    bar: "bg-emerald-500",
  },
  violet: {
    iconWrapper: "bg-violet-50 text-violet-600",
    bar: "bg-violet-500",
  },
  amber: {
    iconWrapper: "bg-amber-50 text-amber-600",
    bar: "bg-amber-500",
  },
};

export default function ActivityStatCard({
  title,
  value,
  description,
  icon: Icon,
  accent = "blue",
}) {
  const styles = accentStyles[accent] ?? accentStyles.blue;

  return (
    <article className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-shadow duration-200 hover:shadow-md">
      <div className={`absolute inset-x-0 top-0 h-1 ${styles.bar}`} />

      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            {typeof value === "number" ? value.toLocaleString("en-US") : value}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${styles.iconWrapper}`}
        >
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      </div>

      <p className="mt-4 text-sm text-slate-500">{description}</p>
    </article>
  );
}