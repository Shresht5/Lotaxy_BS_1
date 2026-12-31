import React, { createContext, useContext, useEffect, useState } from "react";
import { IconClose } from "../component/Icons";

type PopupData = {
  id: number;
  title: string;
  content: React.ReactNode;
};

type PopupContextType = {
  openPopup: (title: string, content: React.ReactNode) => void;
  closePopup: () => void;
  closeAllPopups: () => void;
};

const PopupContext = createContext<PopupContextType | null>(null);

export const usePopup = () => {
  const context = useContext(PopupContext);
  if (!context) throw new Error("usePopup must be used within a PopupProvider");
  return context;
};

export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [popups, setPopups] = useState<PopupData[]>([]);

  // Push a new layer onto the stack
  const openPopup = (title: string, content: React.ReactNode) => {
    setPopups((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), title, content },
    ]);
  };

  // Pop only the topmost layer
  const closePopup = () => {
    setPopups((prev) => prev.slice(0, -1));
  };

  // Optional helper to clear all stacked popups at once
  const closeAllPopups = () => {
    setPopups([]);
  };

  // Close only the top popup when pressing Escape
  useEffect(() => {
    if (popups.length === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popups.length]);

  return (
    <PopupContext.Provider value={{ openPopup, closePopup, closeAllPopups }}>
      {children}

      {popups.map((popup, index) => {
        const isTop = index === popups.length - 1;
        // Slight visual offset per layer so stacked modals look clearly layered
        const offsetPx = Math.min(index * 12, 48);

        return (
          <div
            key={popup.id}
            style={{ zIndex: 55 + index }}
            onClick={isTop ? closePopup : undefined}
            className={`absolute inset-0 flex items-center justify-center p-4 transition-colors ${
              index === 0
                ? "bg-[var(--colour-back-2)]/20 backdrop-blur-xs"
                : "bg-black/25"
            }`}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                transform: `translate(${offsetPx}px, ${offsetPx}px)`,
              }}
              className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-[var(--colour-front-1)] shadow-[0_0_20px_-5px_var(--colour-purple)] transition-transform"
            >
              {/* Popup Header */}
              <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] px-4 py-2.5">
                <div className="flex items-center gap-2">
                  {index > 0 && (
                    <span className="rounded bg-[var(--colour-purple)]/15 px-1.5 py-0.5 text-[10px] font-medium text-[var(--colour-purple)]">
                      Layer {index + 1}
                    </span>
                  )}
                  <h2 className="text-xs font-semibold text-[var(--colour-purple)]">
                    {popup.title}
                  </h2>
                </div>

                <button
                  onClick={closePopup}
                  aria-label="Close"
                  className="rounded px-2 py-0.5 text-xs text-[var(--colour-front-2)] transition hover:bg-[var(--colour-red)]/30 cursor-pointer"
                >
                  <IconClose />
                </button>
              </div>

              {/* Scrollable Popup Body */}
              <div className="flex-1 overflow-y-auto p-4">{popup.content}</div>
            </div>
          </div>
        );
      })}
    </PopupContext.Provider>
  );
}
