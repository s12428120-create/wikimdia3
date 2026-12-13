import { useEffect, useState } from 'react';
import { Bot, Edit3, Info, Users, UserCheck } from 'lucide-react';
import StatCard from '../components/Overview/StatCard';
import EditingActivityChart from '../components/Overview/EditingActivityChart';
import HumanBotChart from '../components/Overview/HumanBotChart';
import { getOverview } from '../services/overviewService';
import { formatDateTime, formatNumber } from '../utils/formattOVER';

const REFRESH_INTERVAL = 10000;

function Overview() {
  const [overview, setOverview] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    let timer;

    async function loadOverview() {
      try {
        const data = await getOverview();

        if (!cancelled) {
          setOverview(data);
          setError('');
        }
      } catch {
        if (!cancelled) {
          setError('Could not refresh the overview data.');
        }
      } finally {
        if (!cancelled) {
          timer = setTimeout(loadOverview, REFRESH_INTERVAL);
        }
      }
    }

    loadOverview();

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, []);

  if (error && !overview) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </p>
    );
  }

  if (!overview) {
    return (
      <p className="p-4 text-sm text-slate-500">
        Loading overview...
      </p>
    );
  }

  const stats = [
    {
      title: 'Total Edits',
      value: formatNumber(overview.totalEdits),
      icon: Edit3,
      color: 'blue',
      description: 'Total edits in the displayed period.',
    },
    {
      title: 'Human Edits',
      value: formatNumber(overview.humanEdits),
      icon: UserCheck,
      color: 'green',
      description: 'Edits made by human editors.',
    },
    {
      title: 'Bot Edits',
      value: formatNumber(overview.botEdits),
      icon: Bot,
      color: 'purple',
      description: 'Edits made by automated accounts.',
    },
    {
      title: 'Active Editors',
      value: formatNumber(overview.activeEditors),
      icon: Users,
      color: 'amber',
      description: 'Distinct editor names in the displayed period.',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Overview
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            A summary of Wikipedia editing activity, including human and bot contributions.
          </p>
        </div>

        <div className="text-xs text-slate-500 sm:text-right">
          <p>
            Last updated:{' '}
            <span className="font-medium text-slate-700">
              {formatDateTime(overview.lastUpdated)}
            </span>
          </p>

          {overview.isMockData ? (
            <p className="mt-1 inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-amber-700">
              <Info className="h-3 w-3" />
              Demo data - not live Wikimedia data
            </p>
          ) : (
            <>
              <p className="mt-1">
                Latest stored 60-minute period
              </p>

              {overview.periodStart && overview.periodEnd && (
                <p className="mt-1">
                  {formatDateTime(overview.periodStart)}
                  {' - '}
                  {formatDateTime(overview.periodEnd)}
                </p>
              )}

              <p className="mt-1">
                Auto-refresh every 10 seconds
              </p>
            </>
          )}
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
          {error} Showing the last successfully loaded data.
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <EditingActivityChart data={overview.editingActivity} />
        </div>

        <div className="min-w-0">
          <HumanBotChart data={overview.humanBotBreakdown} />
        </div>
      </div>
    </div>
  );
}

export default Overview;