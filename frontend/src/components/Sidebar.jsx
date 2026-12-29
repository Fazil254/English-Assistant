import {
  Home,
  Languages,
  SpellCheck2,
  Sparkles,
  Settings as SettingsIcon,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { useLayoutEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import AnimatedNavLink from "./AnimatedNavLink";

const links = [
  { to: "/", label: "Home", icon: Home, end: true },
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/translator", label: "Translate", icon: Languages },
  { to: "/checker", label: "Text checker", icon: SpellCheck2 },
  { to: "/prompt-generator", label: "Prompt engineering", icon: Sparkles },
];

export default function Sidebar({ collapsed, onToggle }) {
  const sidebarRef = useRef(null);
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    const sidebar = sidebarRef.current;
    if (!sidebar) return undefined;
    const measureActive = () => {
      const active = sidebar.querySelector(".animated-nav-link.is-active");
      if (!active) return;
      const sidebarBounds = sidebar.getBoundingClientRect();
      const activeBounds = active.getBoundingClientRect();
      sidebar.style.setProperty("--sidebar-active-x", `${activeBounds.left - sidebarBounds.left}px`);
      sidebar.style.setProperty("--sidebar-active-y", `${activeBounds.top - sidebarBounds.top}px`);
      sidebar.style.setProperty("--sidebar-active-width", `${activeBounds.width}px`);
      sidebar.style.setProperty("--sidebar-active-height", `${activeBounds.height}px`);
    };
    measureActive();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measureActive);
    observer?.observe(sidebar);
    window.addEventListener("resize", measureActive);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", measureActive);
    };
  }, [pathname, collapsed]);

  return (
    <aside ref={sidebarRef} className={`sidebar glass-surface${collapsed ? " sidebar--collapsed" : ""}`} aria-label="Primary navigation">
      <span className="sidebar-active-glass" aria-hidden="true" />
      <div className="sidebar-brand-row">
        <Link className="sidebar-brand" to="/" aria-label="English Assistant home">
          <span className="brand-mark" aria-hidden="true">e</span>
          <span className="brand-copy"><strong>English Assistant</strong><small>Writing workspace</small></span>
        </Link>
        <button type="button" className="sidebar-collapse" onClick={onToggle} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={collapsed ? "Expand sidebar" : "Collapse sidebar"}>
          {collapsed ? <PanelLeftOpen aria-hidden="true" /> : <PanelLeftClose aria-hidden="true" />}
        </button>
      </div>

      <div className="nav-group-label">Workspace</div>
      {links.map(({ to, label, icon: Icon, end }) => (
        <AnimatedNavLink
          key={to}
          to={to}
          end={end}
          icon={Icon}
          title={collapsed ? label : undefined}
          aria-label={label}
        >
          {label}
        </AnimatedNavLink>
      ))}

      <div className="sidebar-spacer" />
      <div className="nav-group-label">Preferences</div>
      <AnimatedNavLink to="/settings" icon={SettingsIcon} title={collapsed ? "Settings" : undefined} aria-label="Settings">Settings</AnimatedNavLink>
    </aside>
  );
}
