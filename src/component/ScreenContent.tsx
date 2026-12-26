import { useEffect } from "react";
import { Portal } from "../screens/Portal";
import { Contacts } from "../screens/client/Contacts";

interface ScreenContentProps {
  activeScreen: string;
  activeSubScreen: string;
  onNavigate: (screenName: string, subScreenName?: string) => void;
}

export const ScreenContent = ({
  activeScreen,
  activeSubScreen,
  onNavigate,
}: ScreenContentProps) => {
  const renderScreen = () => {
    switch (activeScreen) {
      case "Portal":
        return <Portal onNavigate={onNavigate} />;

      case "Client":
        switch (activeSubScreen) {
          case "Contacts":
            return (
              <Contacts
                onNavigate={onNavigate}
                activeScreen={activeScreen}
                activeSubScreen={activeSubScreen}
              />
            );
          default:
            return (
              <div className="rounded-lg border border-[var(--colour-back-2)] p-6 text-xs">
                Client / {activeSubScreen}
              </div>
            );
        }
      default:
        return (
          <div className="rounded-lg border border-[var(--colour-back-2)] p-6 text-xs">
            {activeScreen} {activeSubScreen && `/ ${activeSubScreen}`}
          </div>
        );
    }
  };

  return (
    <main className="h-[calc(100vh-36px)] w-full flex-1 overflow-y-auto p-4">
      {renderScreen()}
    </main>
  );
};
