import { Folder, Network, Bot, Database } from "lucide-react";
import { cn } from "../lib/utils";
import { ThemeToggle } from "./ThemeToggle";

const navItems = [
  { icon: Folder, label: "Workspaces" },
  { icon: Network, label: "Graph" },
  { icon: Bot, label: "Agents" },
  { icon: Database, label: "Memory" },
] as const;

export function LeftRail() {
  return (
    <div className="w-14 h-screen bg-surface-2 border-r border-border flex flex-col">
      <nav className="flex-1 flex flex-col gap-2 p-2">
        {navItems.map(({ icon: Icon, label }) => (
          <button
            key={label}
            aria-label={label}
            className={cn(
              "h-10 w-10 rounded-control",
              "flex items-center justify-center",
              "text-text-muted hover:text-text",
              "hover:bg-surface",
              "transition-colors duration-150",
              label === "Workspaces" && "bg-surface text-text"
            )}
          >
            <Icon size={16} strokeWidth={1.5} />
          </button>
        ))}
      </nav>
      <div className="p-2">
        <ThemeToggle />
      </div>
    </div>
  );
}
