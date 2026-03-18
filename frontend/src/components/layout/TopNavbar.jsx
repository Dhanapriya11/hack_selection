import { useState } from 'react';
import { LogOut, Moon, Sun, Bell } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';

const TopNavbar = ({ title }) => {
  const { darkMode, setDarkMode } = useTheme();
  const { user, logout } = useAuth();
  const [notif] = useState(2);

  return (
    <header className="glass-card px-5 py-3 flex items-center justify-between">
      <div>
        {title && <h2 className="text-base font-semibold">{title}</h2>}
        {!title && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {/* notifications */}
        <button className="relative rounded-xl p-2.5 hover:bg-white/10 dark:hover:bg-white/8 transition">
          <Bell size={17} className="text-slate-400" />
          {notif > 0 && (
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-cyan-400" />
          )}
        </button>

        {/* theme toggle */}
        <button
          className="rounded-xl p-2.5 hover:bg-white/10 dark:hover:bg-white/8 transition text-slate-400"
          onClick={() => setDarkMode(!darkMode)}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* divider */}
        <div className="h-7 w-px bg-slate-200 dark:bg-slate-700" />

        {/* avatar + name */}
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500/40 to-violet-600/40 border border-white/10 flex items-center justify-center font-bold text-xs">
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-sm font-semibold leading-none">{user?.name}</p>
            <p className="text-[11px] text-slate-400 capitalize mt-0.5">{user?.role}</p>
          </div>
        </div>

        {/* logout */}
        <button
          className="rounded-xl p-2.5 hover:bg-rose-500/10 transition text-slate-400 hover:text-rose-400"
          onClick={logout}
          title="Sign out"
        >
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
};

export default TopNavbar;
