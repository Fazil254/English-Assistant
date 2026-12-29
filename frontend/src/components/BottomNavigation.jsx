import { Home, Languages, SpellCheck2, Sparkles, Settings } from "lucide-react";
import FloatingGlassNavigation from "./glass/FloatingGlassNavigation";

const items = [
  { to: "/dashboard", label: "Dashboard", icon: Home },
  { to: "/translator", label: "Translate", icon: Languages },
  { to: "/checker", label: "Text checker", icon: SpellCheck2 },
  { to: "/prompt-generator", label: "Prompt AI", icon: Sparkles },
  { to: "/settings", label: "Settings", icon: Settings },
];

export default function BottomNavigation() {
  return <FloatingGlassNavigation items={items} className="bottom-navigation glass-surface" label="Primary navigation" />;
}
