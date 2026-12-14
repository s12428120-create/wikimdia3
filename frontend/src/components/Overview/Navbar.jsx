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

      <div className="flex items-center gap-3">

        <img
          src="/logo.png"
          alt="WikiPulse Logo"
          className="h-12 w-12 object-contain"
        />

        <div>

          <p className="text-base font-bold text-slate-900">
            Wiki<span className="text-blue-600">Pulse</span>
          </p>

          <p className="hidden text-xs text-slate-500 sm:block">
            Real-Time Wikipedia Analytics
          </p>

        </div>

      </div>

    </header>
  );
}

export default Navbar;