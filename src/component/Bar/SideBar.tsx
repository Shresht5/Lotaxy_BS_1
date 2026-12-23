import React from "react";
import { ScreenGroup } from "../../global/type";
import {
  SCREEN_DATA,
  SCREEN_ICONS,
  SUBSCREEN_ICONS,
} from "../../global/screens";
import { IconSettings } from "../Icons";
import { SidebarButton } from "./../Button/SideBarButton";

interface SidebarProps {
  activeScreen: string;
  activeSubScreen: string;
  subScreens: string[];
  onSelectScreen: (group: ScreenGroup) => void;
  onSelectSubScreen: (sub: string) => void;
}

export const Sidebar = ({
  activeScreen,
  activeSubScreen,
  subScreens,
  onSelectScreen,
  onSelectSubScreen,
}: SidebarProps) => {
  return (
    <div className="absolute inset-y-0 left-0 z-50 flex items-start select-none">
      {/* Main Sidebar */}
      <aside className="group flex h-full w-12 hover:w-28 flex-col gap-1 bg-[var(--colour-back-1)] shadow-[2px_0_10px_-3px_var(--colour-purple)] p-1.5 transition-all duration-200 overflow-hidden">
        {SCREEN_DATA.map((group) => (
          <SidebarButton
            key={group.name}
            label={group.name}
            icon={SCREEN_ICONS[group.name]}
            isActive={activeScreen === group.name}
            onClick={() => onSelectScreen(group)}
          />
        ))}

        {/* Bottom Settings Button */}
        <SidebarButton
          label="Setting"
          icon={<IconSettings />}
          isActive={activeScreen === "Setting"}
          onClick={() => onSelectScreen({ name: "Setting", subScreens: [] })}
          className="mt-auto h-9 rounded-none border-t border-[var(--colour-back-2)] px-2.5"
        />
      </aside>

      {/* Small Floating Sub-Sidebar Box */}
      {subScreens.length > 0 && (
        <aside className="group mt-2 ml-2 flex w-10 hover:w-28 flex-col gap-1 rounded-lg bg-[var(--colour-back-1)] shadow-[2px_0_10px_-3px_var(--colour-purple)] p-1 transition-all duration-200 overflow-hidden">
          {subScreens.map((sub) => (
            <SidebarButton
              key={sub}
              label={sub}
              icon={SUBSCREEN_ICONS[sub]}
              isActive={activeSubScreen === sub}
              onClick={() => onSelectSubScreen(sub)}
              glow
              className="h-8 px-2"
            />
          ))}
        </aside>
      )}
    </div>
  );
};
