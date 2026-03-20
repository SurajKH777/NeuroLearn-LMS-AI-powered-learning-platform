import { Link, NavLink } from 'react-router-dom';
import { GraduationCap, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-full px-4 py-2 text-sm transition ${isActive ? 'bg-cyan-500/20 text-cyan-300' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`;

export default function Navbar() {
  const { user, logoutUser } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-3 text-white">
          <div className="rounded-2xl bg-cyan-500/15 p-2 text-cyan-300">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <div className="text-lg font-semibold">NeuroLearn LMS</div>
            <div className="text-xs text-slate-400">AI-powered learning platform</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          <NavLink to="/" className={navClass}>Home</NavLink>
          <NavLink to="/courses" className={navClass}>Courses</NavLink>
          {user && <NavLink to="/dashboard" className={navClass}>Dashboard</NavLink>}
          {user && <NavLink to="/my-courses" className={navClass}>My Courses</NavLink>}
          {user && <NavLink to="/ai-assistant" className={navClass}>AI Assistant</NavLink>}
          {user?.role === 'admin' && <NavLink to="/create-course" className={navClass}>Create Course</NavLink>}
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <div className="hidden rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 sm:block">
                {user.name} · <span className="text-cyan-300">{user.role}</span>
              </div>
              <button
                onClick={logoutUser}
                className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
              >
                Logout
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10">Login</Link>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full bg-cyan-500 px-4 py-2 text-sm font-medium text-slate-950 transition hover:bg-cyan-400">
                <Sparkles className="h-4 w-4" />
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
