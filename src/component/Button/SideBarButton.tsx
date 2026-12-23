import React from "react";

interface SidebarButtonProps {
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
  glow?: boolean;
  className?: string;
}

export const SidebarButton = ({
  label,
  icon,
  isActive,
  onClick,
  glow = false,
  className = "h-9 px-2.5",
}: SidebarButtonProps) => {
  return (
    <button
      onClick={onClick}
      className={`flex shrink-0 items-center rounded-md cursor-pointer  text-left text-xs font-medium transition-all ${className} ${
        isActive
          ? `text-[var(--colour-purple)] ${
              glow ? "drop-shadow-[0_0_6px_var(--colour-purple)]" : ""
            }`
          : "text-[var(--colour-front-2)] hover:text-[var(--colour-front-1)]"
      }`}
    >
      <span className="flex items-center gap-3">
        <span className="shrink-0">{icon}</span>
        <span className="whitespace-nowrap opacity-0 transition-opacity duration-150 group-hover:opacity-100">
          {label}
        </span>
      </span>
    </button>
  );
};
