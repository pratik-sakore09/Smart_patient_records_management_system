import { useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import LoginModal from './LoginModal';
import { useAuth } from '../context/AuthContext';
import { Stethoscope, UserCheck, ShieldCheck, KeyRound, ChevronRight, LogOut, Lock } from 'lucide-react';

const Layout = ({ children }) => { // Layout Wrapper Component (Composition via children prop)
  const { currentUser, setIsLoginModalOpen, logout } = useAuth(); // Context Hook
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleBadge = () => {
    if (!currentUser) {
      return (
        <button
          onClick={() => navigate('/login')}
          className="px-4 py-1.5 bg-blue-600 text-white rounded-full text-xs font-semibold hover:bg-blue-700 flex items-center gap-1.5 cursor-pointer"
        >
          <Lock size={14} /> Login to Portal
        </button>
      );
    }

    const isDoc = currentUser.role === 'Doctor';
    const isRecept = currentUser.role === 'Receptionist';

    return (
      <div 
        onClick={() => setIsLoginModalOpen(true)}
        className="flex items-center gap-3 bg-slate-50 hover:bg-slate-100 border border-slate-200/80 px-3.5 py-1.5 rounded-full cursor-pointer transition-all shadow-2xs group"
        title="Click to Switch User Role / Login"
      >
        <div className={`p-1.5 rounded-full ${
          isDoc ? 'bg-blue-100 text-blue-700' :
          isRecept ? 'bg-emerald-100 text-emerald-700' :
          'bg-purple-100 text-purple-700'
        }`}>
          {isDoc ? <Stethoscope size={16} /> :
           isRecept ? <UserCheck size={16} /> :
           <ShieldCheck size={16} />}
        </div>

        <div className="text-left">
          <div className="flex items-center gap-1.5 leading-none">
            <span className="text-xs font-bold text-slate-800">{currentUser.name}</span>
            <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
              isDoc ? 'bg-blue-600 text-white' :
              isRecept ? 'bg-emerald-600 text-white' :
              'bg-purple-600 text-white'
            }`}>
              {currentUser.role}
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-medium leading-none block mt-0.5">
            {currentUser.title || currentUser.department}
          </span>
        </div>

        <div className="flex items-center gap-1 pl-1 text-slate-400 group-hover:text-slate-700 transition-colors">
          <KeyRound size={13} />
          <span className="text-[11px] font-medium hidden sm:inline">Switch</span>
          <ChevronRight size={13} />
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-gray-50 text-slate-900 font-sans">
      <Sidebar />
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        <header className="bg-white h-16 border-b border-gray-200 flex items-center justify-between px-8 shadow-xs shrink-0">
          <div>
            <h2 className="text-lg font-bold text-slate-800 tracking-tight">SmartClinic Records</h2>
            <p className="text-xs text-slate-400 hidden sm:block">Patient Record System</p>
          </div>

          <div className="flex items-center gap-3">
            {getRoleBadge()}
            {currentUser && (
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors cursor-pointer"
                title="Log Out"
              >
                <LogOut size={18} />
              </button>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </main>

      {/* Global Role Switch / Login Modal */}
      <LoginModal />
    </div>
  );
};

export default Layout;
