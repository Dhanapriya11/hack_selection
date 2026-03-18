import { NavLink } from 'react-router-dom';
import { CalendarDays, LayoutDashboard, QrCode, Ticket, UserCircle, BarChart3, PlusCircle, Zap, Users } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const iconMap = {
  dashboard: LayoutDashboard,
  events:    CalendarDays,
  tickets:   Ticket,
  profile:   UserCircle,
  create:    PlusCircle,
  scanner:   QrCode,
  analytics: BarChart3,
  users:     Users
};

const Sidebar = ({ links }) => {
  const { user } = useAuth();

  return (
    <aside className="glass-card p-4 flex flex-col gap-6">
      {/* brand */}
      <div className="flex items-center gap-2.5 px-1">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center shrink-0">
          <Zap size={15} className="text-white" />
        </div>
        <span className="font-extrabold text-lg gradient-text">Vyntra</span>
      </div>

      {/* user pill */}
      <div className="flex items-center gap-3 px-1">
        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-cyan-500/30 to-violet-600/30 border border-white/10 flex items-center justify-center font-bold text-sm">
          {user?.name?.[0]?.toUpperCase() ?? 'U'}
        </div>
        <div className="overflow-hidden">
          <p className="text-sm font-semibold truncate">{user?.name}</p>
          <span className="badge bg-cyan-400/10 text-cyan-300 border border-cyan-400/20 text-[10px] capitalize">
            {user?.role}
          </span>
        </div>
      </div>

      {/* divider */}
      <div className="h-px bg-white/10" />

      {/* nav links */}
      <nav className="space-y-1 flex-1">
        <p className="text-[10px] uppercase tracking-widest text-slate-500 px-3 mb-2">Menu</p>
        {links.map((link) => {
          const Icon = iconMap[link.icon] || LayoutDashboard;
          return (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to.split('/').length <= 2}
              className={({ isActive }) =>
                `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-violet-500/20 border border-cyan-400/25 text-white shadow-[0_0_12px_rgba(34,211,238,0.12)]'
                    : 'text-slate-400 hover:text-white hover:bg-white/8'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon size={16} className={isActive ? 'text-cyan-300' : 'text-slate-500 group-hover:text-slate-300'} />
                  <span>{link.label}</span>
                  {isActive && (
                    <span className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
};

export default Sidebar;
