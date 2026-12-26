import React, { ReactNode, useEffect } from "react";

export const ScreenHeader = ({
  onNavigate,
  activeScreen,
  activeSubScreen,
  children,
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen: string;
  activeSubScreen: string;
  children: ReactNode;
}) => {
  return (
    <div className="flex justify-between">
      <div className="flex text-[length:var(--t-2)] text-[var(--colour-front-2)]">
        <h1 className=" pr-1 ">{activeScreen}</h1>
        {activeSubScreen && "/"}
        <h2 className="pl-1 text-[var(--colour-front-1)]">{activeSubScreen}</h2>
      </div>
      <div>{children}</div>
    </div>
  );
};
