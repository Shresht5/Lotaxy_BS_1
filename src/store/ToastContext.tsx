import React, { createContext, useContext, useState } from "react";

type Toast = { id: number; message: string };

type ToastContextType = {
  addToast: (message: string) => void;
};

const ToastContext = createContext<ToastContextType | null>(null);

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within a ToastProvider");
  return context;
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3000);
  };

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* FIX 2: Added pointer-events-none so your dashboard buttons remain clickable */}
      <div className="absolute top-[60px] right-10 flex flex-col-reverse gap-2 z-[100] pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`text-[var(--colour-front-1)] bg-[var(--colour-purple)]/60 px-4 py-2 rounded shadow-md pointer-events-auto min-w-[150px] transition-all animate-slide-in duration-300`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
