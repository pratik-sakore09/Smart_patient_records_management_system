import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, PlusCircle, ShieldCheck, Stethoscope, UserCheck, KeyRound, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Sidebar = () => { // Navigation Sidebar Component
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, setIsLoginModalOpen, logout } = useAuth(); // Context Hook

  const links = [
    { to: '/', icon: Home, label: 'Dashboard' },
    { to: '/patients', icon: Users, label: 'Patients' },
    { to: '/patients/add', icon: PlusCircle, label: 'Add Patient' },
  ];

  const getRoleIcon = () => {
    if (currentUser?.role === 'Doctor') return <Stethoscope size={16} className="text-blue-400" />;
    if (currentUser?.role === 'Receptionist') return <UserCheck size={16} className="text-emerald-400" />;
    return <ShieldCheck size={16} className="text-purple-400" />;
  };

  return (
    <aside className="w-64 bg-slate-900 text-white min-h-screen flex flex-col shadow-xl border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800/80">
        <h1 className="text-xl font-bold flex items-center gap-2.5">
          <span className="bg-gradient-to-tr from-blue-600 to-indigo-500 text-white p-2 rounded-xl text-sm font-black shadow-md shadow-blue-500/30">
            PRM
          </span>
          <div>
            <span className="tracking-tight text-white block leading-tight">SmartClinic</span>
            <span className="text-[10px] font-semibold text-blue-400 tracking-wider uppercase block">Healthcare Portal</span>
          </div>
        </h1>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1.5">
        <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider px-3 mb-2">
          Navigation
        </div>
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.to || (link.to !== '/' && location.pathname.startsWith(link.to));
          return (
            <Link
              key={link.to}
              to={link.to}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl transition-all font-medium text-sm ${
                isActive 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30 font-semibold' 
                  : 'text-slate-400 hover:bg-slate-800/80 hover:text-white'
              }`}
            >
              <Icon size={18} />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Session Footer Card */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/50">
        <div className="bg-slate-800/70 rounded-xl p-3 border border-slate-700/60">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-slate-700/70 rounded-lg">
              {getRoleIcon()}
            </div>
            <div className="overflow-hidden flex-1">
              <p className="text-xs font-bold text-white truncate">{currentUser?.name}</p>
              <p className="text-[11px] text-slate-400 font-medium truncate">{currentUser?.role}</p>
            </div>
          </div>

          <div className="flex gap-1.5 mt-2.5">
            <button
              onClick={() => setIsLoginModalOpen(true)}
              className="flex-1 py-1.5 px-2 bg-slate-700 hover:bg-slate-600 text-slate-200 text-xs font-medium rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <KeyRound size={12} />
              <span>Switch User</span>
            </button>
            <button
              onClick={() => {
                logout();
                navigate('/login');
              }}
              className="py-1.5 px-2.5 bg-slate-800 hover:bg-red-950/60 hover:text-red-400 text-slate-400 text-xs font-medium rounded-lg transition-colors flex items-center justify-center cursor-pointer border border-slate-700"
              title="Log Out"
            >
              <LogOut size={13} />
            </button>
          </div>
        </div>

        <div className="mt-2 text-[10px] text-slate-500 text-center">
          SmartClinic Records v1.0
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
