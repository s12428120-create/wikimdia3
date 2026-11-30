import { Menu } from 'lucide-react';

function Navbar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-slate-200 bg-white px-4 sm:px-6">
      <button
        type="button"
        onClick={onMenuClick}
        className="rounded-md p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div>
        <p className="text-sm font-semibold text-slate-900">Wikipedia Monitor</p>
        <p className="hidden text-xs text-slate-500 sm:block">Wikipedia editing activity dashboard</p>
      </div>
    </header>
  );
}

export default Navbar;
