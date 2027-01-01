import React from "react";
import { openUrl } from "@tauri-apps/plugin-opener";

interface FooterProps {
  version?: string;
}

const Footer: React.FC<FooterProps> = ({ version = "v1.0.0" }) => {
  const year = new Date().getFullYear();

  const handleOpenWebsite = async (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    try {
      await openUrl("https://dharminsoft.site");
    } catch (err) {
      console.error("Failed to open website:", err);
    }
  };

  return (
    <footer className="flex items-center justify-between border-t border-[var(--colour-back-2)] bg-[var(--colour-back-1)] px-4 py-1.5 text-[length:var(--t-3)] text-[var(--colour-front-2)] select-none">
      {/* Left: App Name & Version */}
      <div className="flex items-center gap-2">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--colour-purple)]" />
        <span className="font-medium text-[var(--colour-front-1)]">Lotaxy</span>
        <span className="font-mono text-[11px]">{version}</span>
      </div>

      {/* Center: Brand Credit */}
      <div>
        Made by{" "}
        <a
          href="https://dharminsoft.site"
          onClick={handleOpenWebsite}
          className="cursor-pointer font-semibold text-[var(--colour-purple)] hover:underline"
        >
          Dharminsoft
        </a>
      </div>

      {/* Right: Copyright */}
      <div className="hidden sm:block">© {year} Dharminsoft</div>
    </footer>
  );
};

export default Footer;
