import { ChevronDown, Filter, Globe, RotateCcw, Users } from "lucide-react";
import { wikiLabels } from "../../data/activityMockData";

const ALL_VALUE = "all";

const editorTypeOptions = [
  { value: ALL_VALUE, label: "All Editors" },
  { value: "human", label: "Human" },
  { value: "bot", label: "Bot" },
];

const selectClassName =
  "w-full appearance-none rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-10 text-sm text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20";

function FilterSelect({ id, label, icon: Icon, value, onChange, options }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-xs font-semibold uppercase tracking-wide text-slate-500"
      >
        {label}
      </label>

      <div className="relative">
        <Icon
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <select
          id={id}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={selectClassName}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
      </div>
    </div>
  );
}

export default function ActivityFilters({
  availableWikis = [],
  selectedWiki,
  onWikiChange,
  selectedEditorType,
  onEditorTypeChange,
  onReset,
  hasActiveFilters = false,
}) {
  const wikiOptions = [
    { value: ALL_VALUE, label: "All Wikis" },
    ...availableWikis.map((wiki) => ({
      value: wiki,
      label: `${wikiLabels[wiki] ?? wiki} (${wiki})`,
    })),
  ];

  return (
    <section
      aria-label="Activity filters"
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
          <Filter className="h-4 w-4 text-slate-500" aria-hidden="true" />
          Filters
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/40 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          Reset filters
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FilterSelect
          id="wiki-filter"
          label="Wiki"
          icon={Globe}
          value={selectedWiki}
          onChange={onWikiChange}
          options={wikiOptions}
        />
        <FilterSelect
          id="editor-type-filter"
          label="Editor Type"
          icon={Users}
          value={selectedEditorType}
          onChange={onEditorTypeChange}
          options={editorTypeOptions}
        />
      </div>
    </section>
  );
}