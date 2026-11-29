import Icon from "./Icon";

export function LoadingState() {
  return (
    <div className="space-y-6" aria-busy="true" aria-live="polite">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-36 animate-pulse rounded-xl border border-slate-200 bg-white p-5">
            <div className="h-3 w-24 rounded bg-slate-100" />
            <div className="mt-4 h-8 w-32 rounded bg-slate-100" />
            <div className="mt-6 h-3 w-40 rounded bg-slate-100" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
        <div className="h-80 animate-pulse rounded-xl border border-slate-200 bg-white" />
      </div>
      <p className="text-center text-sm text-slate-400">Loading analytics…</p>
    </div>
  );
}

export function EmptyState({ onRefresh }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon name="inbox" className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">No experiment results yet</h2>
      <p className="mt-1 max-w-md text-sm text-slate-500">
        HyperLogLog++ experiment results will appear here once they are available from the backend.
      </p>
      <button
        onClick={onRefresh}
        className="mt-6 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        Check again
      </button>
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-xl border border-red-100 bg-white px-6 py-16 text-center shadow-sm">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
        <Icon name="alert" className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-base font-semibold text-slate-900">Couldn't load analytics</h2>
      <p className="mt-1 max-w-md text-sm text-slate-500">{message || "Something went wrong while contacting the server."}</p>
      <button
        onClick={onRetry}
        className="mt-6 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700"
      >
        Retry
      </button>
    </div>
  );
}