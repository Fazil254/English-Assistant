import { Link } from "react-router-dom";
import AppearanceControl from "./AppearanceControl";

export default function MobileTopBar() {
  return (
    <header className="mobile-topbar glass-surface">
      <Link to="/" className="mobile-brand" aria-label="English Assistant home">
        <span className="brand-mark" aria-hidden="true">e</span>
        <span>English Assistant</span>
      </Link>
      <AppearanceControl compact />
    </header>
  );
}
