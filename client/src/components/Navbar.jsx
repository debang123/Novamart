import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const linkClass = ({ isActive }) =>
  `text-sm font-medium transition ${isActive ? 'text-[var(--color-accent)]' : 'text-zinc-400 hover:text-zinc-100'}`;

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-border)] glass">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link to="/" className="font-display text-xl font-bold tracking-tight text-zinc-50">
          Nova<span className="text-[var(--color-accent)]">Mart</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex">
          <NavLink to="/" className={linkClass} end>
            Browse
          </NavLink>
          {user && (
            <>
              <NavLink to="/sell" className={linkClass}>
                Sell
              </NavLink>
              <NavLink to="/cart" className={linkClass}>
                Cart
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}
            </>
          )}
        </nav>
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden text-sm text-[var(--color-muted)] sm:inline">
                Hi, {user.name.split(' ')[0]}
              </span>
              <button type="button" onClick={logout} className="btn-ghost py-2 text-xs">
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-ghost py-2 text-xs">
                Log in
              </Link>
              <Link to="/register" className="btn-primary py-2 text-xs">
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
