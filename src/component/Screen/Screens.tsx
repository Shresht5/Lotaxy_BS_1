import { useState } from "react";
import { SCREEN_DATA } from "../../global/screens";
import { ScreenGroup } from "../../global/type";
import { ScreenContent } from "./ScreenContent";
import { Sidebar } from "../Bar/SideBar";
import { recordScreenVisit } from "../../utils/screenHistory";
import { useAutoBackup } from "../../utils/sql/useAutoBackup";

export const Screens = () => {
  useAutoBackup();

  const [activeScreen, setActiveScreen] = useState<string>("Portal");
  const [activeSubScreen, setActiveSubScreen] = useState<string>("");

  const currentGroup = SCREEN_DATA.find((item) => item.name === activeScreen);
  const subScreens = currentGroup?.subScreens ?? [];

  const handleSelectScreen = (group: ScreenGroup) => {
    const firstSub = group.subScreens.length > 0 ? group.subScreens[0] : "";
    setActiveScreen(group.name);
    setActiveSubScreen(firstSub);
    recordScreenVisit(group.name, firstSub);
  };

  const handleSelectSubScreen = (sub: string) => {
    setActiveSubScreen(sub);
    recordScreenVisit(activeScreen, sub);
  };

  const handleNavigate = (screenName: string, subScreenName?: string) => {
    const targetGroup = SCREEN_DATA.find((item) => item.name === screenName);
    const resolvedSub =
      subScreenName ??
      (targetGroup && targetGroup.subScreens.length > 0
        ? targetGroup.subScreens[0]
        : "");

    setActiveScreen(screenName);
    setActiveSubScreen(resolvedSub);
    recordScreenVisit(screenName, resolvedSub);
  };

  return (
    <div className="relative flex h-full w-full overflow-hidden bg-[var(--colour-back-1)] text-[var(--colour-front-1)]">
      <Sidebar
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
        subScreens={subScreens}
        onSelectScreen={handleSelectScreen}
        onSelectSubScreen={handleSelectSubScreen}
      />

      <div className="absolute inset-0 flex flex-1 overflow-hidden pl-24 transition-all">
        <ScreenContent
          activeScreen={activeScreen}
          activeSubScreen={activeSubScreen}
          onNavigate={handleNavigate}
        />
      </div>
    </div>
  );
};
