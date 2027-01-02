import { useEffect, useState } from "react";

export function ContextMenu() {
  const [menu, setMenu] = useState<{
    x: number;
    y: number;
    hasSelection: boolean;
  } | null>(null);

  useEffect(() => {
    if (import.meta.env.DEV) return;

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      const selection = window.getSelection()?.toString() || "";

      const menuWidth = 140;
      const menuHeight = 76;
      const x = Math.min(e.clientX, window.innerWidth - menuWidth);
      const y = Math.min(e.clientY, window.innerHeight - menuHeight);

      setMenu({ x, y, hasSelection: selection.length > 0 });
    };

    const closeMenu = () => setMenu(null);

    document.addEventListener("contextmenu", handleContextMenu);
    document.addEventListener("click", closeMenu);
    window.addEventListener("blur", closeMenu);

    return () => {
      document.removeEventListener("contextmenu", handleContextMenu);
      document.removeEventListener("click", closeMenu);
      window.removeEventListener("blur", closeMenu);
    };
  }, []);

  if (!menu) return null;

  const handleCopy = async () => {
    const text = window.getSelection()?.toString();
    if (text) {
      await navigator.clipboard.writeText(text);
    }
    setMenu(null);
  };

  const handleSelectAll = () => {
    const active = document.activeElement;
    if (
      active instanceof HTMLInputElement ||
      active instanceof HTMLTextAreaElement
    ) {
      active.select();
    } else {
      document.execCommand("selectAll");
    }
    setMenu(null);
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      style={{ top: menu.y, left: menu.x, fontSize: "var(--t-3)" }}
      className="fixed z-200 min-w-[140px] py-1 rounded-md shadow-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-[var(--colour-front-1)]"
    >
      <button
        disabled={!menu.hasSelection}
        onClick={handleCopy}
        className={`block w-full text-left px-3 py-1.5 transition-colors ${
          menu.hasSelection
            ? "cursor-pointer hover:bg-[var(--colour-back-2)] text-[var(--colour-front-1)]"
            : "cursor-default text-[var(--colour-front-2)]"
        }`}
      >
        Copy
      </button>
      <button
        onClick={handleSelectAll}
        className="block w-full text-left px-3 py-1.5 cursor-pointer hover:bg-[var(--colour-back-2)] text-[var(--colour-front-1)] transition-colors"
      >
        Select All
      </button>
    </div>
  );
}
