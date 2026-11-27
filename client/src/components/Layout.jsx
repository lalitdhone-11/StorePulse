import { NavLink, Outlet } from "react-router-dom";
import { homePathFor, useAuth } from "../context/AuthContext.jsx";

const NAV = {
  ADMIN: [
    { to: "/admin", label: "Dashboard", end: true },
    { to: "/admin/users", label: "Users" },
    { to: "/admin/stores", label: "Stores" },
  ],
  USER: [{ to: "/stores", label: "Stores" }],
  OWNER: [{ to: "/owner", label: "My store" }],
};

const ROLE_LABEL = { ADMIN: "Administrator", USER: "Member", OWNER: "Store owner" };

export default function Layout() {
  const { user, logout } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <NavLink to={homePathFor(user.role)} className="brand">
          <span className="brand-mark" aria-hidden="true" />
          StorePulse
        </NavLink>

        <nav className="topbar-nav" aria-label="Main">
          {NAV[user.role].map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className="nav-link">
              {item.label}
            </NavLink>
          ))}
          <NavLink to="/change-password" className="nav-link">
            Password
          </NavLink>
        </nav>

        <div className="topbar-user">
          <div className="who">
            <strong>{user.name}</strong>
            <span>{ROLE_LABEL[user.role]}</span>
          </div>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            Log out
          </button>
        </div>
      </header>

      <main className="content">
        <Outlet />
      </main>
    </div>
  );
}
