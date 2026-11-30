import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { calculatePercentage, formatNumber, formatPercentage } from '../../utils/formattOVER';

const COLORS = { Human: '#10b981', Bot: '#8b5cf6' };

function BreakdownTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const item = payload[0].payload;
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-slate-900">{item.type}</p>
      <p className="text-slate-600">
        {formatNumber(item.count)} edits ({formatPercentage(item.percentage)})
      </p>
    </div>
  );
}

// `data` comes from the overview service: [{ type: 'Human' | 'Bot', count }]
function HumanBotChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);
  const items = data.map((item) => ({
    ...item,
    percentage: calculatePercentage(item.count, total),
  }));

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">Human vs Bot Edits</h2>
      <p className="mt-1 text-xs text-slate-500">Share of edits made by people and automated accounts.</p>

      {total === 0 ? (
        <p className="py-16 text-center text-sm text-slate-500">No edits recorded yet.</p>
      ) : (
        <>
          <div className="relative mt-4 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={items}
                  dataKey="count"
                  nameKey="type"
                  innerRadius="60%"
                  outerRadius="85%"
                  paddingAngle={2}
                  stroke="none"
                >
                  {items.map((item) => (
                    <Cell key={item.type} fill={COLORS[item.type] ?? '#94a3b8'} />
                  ))}
                </Pie>
                <Tooltip content={<BreakdownTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xl font-semibold text-slate-900">{formatNumber(total)}</span>
              <span className="text-xs text-slate-500">total edits</span>
            </div>
          </div>

          <ul className="mt-4 space-y-2">
            {items.map((item) => (
              <li key={item.type} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-slate-700">
                  <span
                    className="h-3 w-3 rounded-full"
                    style={{ backgroundColor: COLORS[item.type] ?? '#94a3b8' }}
                  />
                  {item.type}
                </span>
                <span className="text-slate-900">
                  <span className="font-medium">{formatNumber(item.count)}</span>
                  <span className="ml-2 text-slate-500">{formatPercentage(item.percentage)}</span>
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

export default HumanBotChart;
