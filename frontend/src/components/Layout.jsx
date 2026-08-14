import Sidebar from "./Sidebar";
import MobileTopBar from "./MobileTopBar";

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <div style={{ flex: 1, minWidth: 0 }}>
        <MobileTopBar />
        <main className="main-area">{children}</main>
      </div>
    </div>
  );
}
