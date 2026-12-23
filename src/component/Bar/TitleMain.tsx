import { getCurrentWindow } from "@tauri-apps/api/window";
import {
  IconMinimize,
  IconMaximize,
  IconClose,
  IconRestore,
  IconSprout,
} from "../Icons";
import { useEffect, useState } from "react";

export function Titlebar() {
  const win = getCurrentWindow();
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const syncMaximized = async () => {
      setIsMaximized(await win.isMaximized());
    };

    syncMaximized();

    const unlistenPromise = win.onResized(() => {
      syncMaximized();
    });

    return () => {
      unlistenPromise.then((unlisten) => unlisten());
    };
  }, [win]);

  return (
    <header
      data-tauri-drag-region
      className="flex h-9 select-none items-center justify-between bg-[var(--colour-back-1)] pl-3 text-xs text-[var(--colour-front-1)] border-b-2 border-[var(--colour-back-2)]"
    >
      <span
        data-tauri-drag-region
        className="flex gap-1 font-semibold text-[var(--colour-purple)] hover:drop-shadow-[0_0_10px_var(--colour-purple)]"
      >
        <IconSprout />
        <h1> Lotaxy</h1>
      </span>

      <div className="flex h-full">
        <button
          onClick={() => win.minimize()}
          aria-label="Minimize"
          className="flex w-11 items-center justify-center transition cursor-pointer  hover:bg-[var(--colour-purple)]/30 "
        >
          <IconMinimize />
        </button>
        <button
          onClick={() => win.toggleMaximize()}
          aria-label={isMaximized ? "Restore" : "Maximize"}
          className="flex w-11 items-center justify-center transition  cursor-pointer hover:bg-[var(--colour-purple)]/30 "
        >
          {isMaximized ? <IconRestore /> : <IconMaximize />}
        </button>
        <button
          onClick={() => win.close()}
          aria-label="Close"
          className="flex w-11 items-center justify-center transition  cursor-pointer hover:bg-[var(--colour-red)]/30 "
        >
          <IconClose />
        </button>
      </div>
    </header>
  );
}
