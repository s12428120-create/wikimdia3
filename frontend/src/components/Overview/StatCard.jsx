const ACCENTS = {
  blue: { bar: 'border-t-blue-500', icon: 'bg-blue-50 text-blue-600' },
  green: { bar: 'border-t-emerald-500', icon: 'bg-emerald-50 text-emerald-600' },
  purple: { bar: 'border-t-purple-500', icon: 'bg-purple-50 text-purple-600' },
  amber: { bar: 'border-t-amber-500', icon: 'bg-amber-50 text-amber-600' },
};

function StatCard({ title, value, description, icon: Icon, color = 'blue' }) {
  const accent = ACCENTS[color] ?? ACCENTS.blue;
  return (
    <div className={`rounded-lg border border-slate-200 border-t-4 bg-white p-5 shadow-sm ${accent.bar}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
        </div>
        {Icon && (
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${accent.icon}`}>
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {description && <p className="mt-3 text-xs text-slate-500">{description}</p>}
    </div>
  );
}

export default StatCard;
