import React, { ReactNode } from "react";
import { ToastProvider } from "./ToastContext";
import { PopupProvider } from "./PopupContext";

export const Store = ({ children }: { children: ReactNode }) => {
  return (
    <ToastProvider>
      <PopupProvider>{children}</PopupProvider>
    </ToastProvider>
  );
};
