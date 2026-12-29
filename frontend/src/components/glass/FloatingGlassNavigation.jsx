import { useLocation } from "react-router-dom";
import AnimatedNavLink from "../AnimatedNavLink";
import { useSounds } from "../../context/SoundContext";

export default function FloatingGlassNavigation({ items, label = "Workspace navigation", value, onChange, className = "" }) {
  const location = useLocation();
  const { play } = useSounds();
  const activeIndex = Math.max(0, items.findIndex((item) => item.to
    ? (item.end ? location.pathname === item.to : location.pathname === item.to || location.pathname.startsWith(`${item.to}/`))
    : item.value === value));
  const count = Math.max(1, items.length);
  return <nav className={`floating-glass-navigation ${className}`.trim()} aria-label={label} style={{ "--glass-nav-count": count, "--glass-nav-index": activeIndex, "--glass-nav-item-width": `calc((100% - 14px - ${Math.max(0, count - 1) * 2}px) / ${count})` }}>
    {items.map(({ to, end, value: itemValue, label: itemLabel, icon: Icon }) => {
      const selected = to ? activeIndex === items.findIndex((item) => item.to === to) : value === itemValue;
      if (to) return <AnimatedNavLink key={to} to={to} end={end} icon={Icon} aria-label={itemLabel} className="floating-glass-navigation__item">{itemLabel}</AnimatedNavLink>;
      return <button key={itemValue} data-sound-managed="true" type="button" className={`floating-glass-navigation__item${selected ? " is-active" : ""}`} aria-label={itemLabel} aria-pressed={selected} onClick={() => { if (selected) return; play("navigation"); onChange?.(itemValue); }}>{Icon && <Icon className="animated-nav-link__icon" aria-hidden="true" strokeWidth={1.8} />}<span className="animated-nav-link__label">{itemLabel}</span></button>;
    })}
  </nav>;
}
