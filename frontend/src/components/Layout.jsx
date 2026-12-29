import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { PanelLeftOpen } from "lucide-react";
import Sidebar from "./Sidebar";
import MobileTopBar from "./MobileTopBar";
import BottomNavigation from "./BottomNavigation";
import AppearanceControl from "./AppearanceControl";

const pageTitles = {
  "/dashboard": ["Workspace", "Dashboard"],
  "/translator": ["Language tools", "Translator"],
  "/checker": ["Writing tools", "Text checker"],
  "/prompt-generator": ["AI tools", "Prompt engineering"],
  "/settings": ["Preferences", "Settings"],
};

export default function Layout({ children }) {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(() => {
    try { return window.localStorage.getItem("english-assistant-sidebar") === "collapsed"; }
    catch { return false; }
  });
  const [eyebrow, title] = pageTitles[location.pathname] || ["Workspace", "English Assistant"];

  useEffect(() => {
    try { window.localStorage.setItem("english-assistant-sidebar", collapsed ? "collapsed" : "expanded"); }
    catch { /* Sidebar preference remains available for this session. */ }
  }, [collapsed]);

  return (
    <div className={`app-shell${collapsed ? " app-shell--collapsed" : ""}`}>
      <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((value) => !value)} />
      <div className="app-workspace">
        <MobileTopBar />
        <header className="desktop-topbar">
          <div className="desktop-title">
            {collapsed && <button type="button" className="sidebar-expand" onClick={() => setCollapsed(false)} aria-label="Expand sidebar"><PanelLeftOpen aria-hidden="true" /></button>}
            <div><span>{eyebrow}</span><strong>{title}</strong></div>
          </div>
          <AppearanceControl compact />
        </header>
        <main className="main-area" key={location.pathname}>
          <div className="page-transition">{children}</div>
        </main>
        <BottomNavigation />
      </div>
    </div>
  );
}
