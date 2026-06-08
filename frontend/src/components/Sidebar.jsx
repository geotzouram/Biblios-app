import { NavLink, useNavigate } from "react-router-dom";
import { PenLine, Users, BarChart3, Settings as SettingsIcon, LogOut, Mail } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { TID } from "../constants/testIds";
import ThemeToggle from "./ThemeToggle";

const items = [
  { to: "/app", label: "Write", icon: PenLine, end: true, tid: TID.sidebarWrite },
  { to: "/app/audience", label: "Audience", icon: Users, tid: TID.sidebarAudience },
  { to: "/app/insights", label: "Insights", icon: BarChart3, tid: TID.sidebarInsights },
  { to: "/app/settings", label: "Settings", icon: SettingsIcon, tid: TID.sidebarSettings },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const handleLogout = async () => {
    await logout();
    nav("/");
  };

  return (
    <aside className="hidden lg:flex w-60 shrink-0 flex-col border-r border-border bg-background">
      <div className="px-6 py-6 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-md bg-foreground text-background flex items-center justify-center">
            <Mail className="h-4 w-4" />
          </div>
          <span className="font-display font-medium tracking-tight text-base">
            Newsletter<span className="font-serif-editorial">os</span>
          </span>
        </div>
        {user && (
          <p className="mt-5 text-sm font-display tracking-tight truncate">{user.newsletter_name}</p>
        )}
        {user && (
          <p className="overline mt-1">Studio</p>
        )}
      </div>

      <nav className="flex-1 px-3 py-4">
        {items.map(({ to, label, icon: Icon, end, tid }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            data-testid={tid}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors mb-1 ${
                isActive
                  ? "bg-accent text-accent-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground"
              }`
            }
          >
            <Icon className="h-4 w-4" />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-border space-y-2">
        <div className="flex items-center justify-between px-2">
          <div className="text-xs text-muted-foreground truncate" data-testid={TID.userMenu}>
            {user?.email}
          </div>
          <ThemeToggle />
        </div>
        <button
          data-testid={TID.sidebarLogout}
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </aside>
  );
}
