import React, { createContext, useContext, useEffect, useState } from "react";
import { IconClose } from "../component/Icons";

type PopupData = {
  title: string;
  content: React.ReactNode;
};

type PopupContextType = {
  openPopup: (title: string, content: React.ReactNode) => void;
  closePopup: () => void;
};

const PopupContext = createContext<PopupContextType | null>(null);

export const usePopup = () => {
  const context = useContext(PopupContext);
  if (!context) throw new Error("usePopup must be used within a PopupProvider");
  return context;
};

export function PopupProvider({ children }: { children: React.ReactNode }) {
  const [popup, setPopup] = useState<PopupData | null>(null);

  const openPopup = (title: string, content: React.ReactNode) => {
    setPopup({ title, content });
  };

  const closePopup = () => setPopup(null);

  // Close when pressing Escape
  useEffect(() => {
    if (!popup) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closePopup();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popup]);

  return (
    <PopupContext.Provider value={{ openPopup, closePopup }}>
      {children}

      {popup && (
        <div
          onClick={closePopup}
          className="absolute inset-0 z-100 flex justify-center bg-[var(--colour-back-2)]/10 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[90vh] w-full max-w-[90vh] flex-col overflow-hidden rounded-lg border border-[var(--colour-back-2)] bg-[var(--colour-back-1)] text-[var(--colour-front-1)] shadow-[0_0_20px_-5px_var(--colour-purple)]"
          >
            {/* Popup Header */}
            <div className="flex items-center justify-between border-b border-[var(--colour-back-2)] px-4 py-2.5">
              <h2 className="text-xs font-semibold text-[var(--colour-purple)]">
                {popup.title}
              </h2>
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
      )}
    </PopupContext.Provider>
  );
}
