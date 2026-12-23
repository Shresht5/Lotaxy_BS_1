import { Portal } from "../screens/Portal";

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
  return (
    <main className="flex-1 w-full min-h-[calc(100vh-36px)] flex-1 overflow-y-auto p-4">
      {activeScreen === "Portal" ? (
        <Portal onNavigate={onNavigate} />
      ) : (
        <div className="rounded-lg border border-[var(--colour-back-2)] p-6 text-xs">
          {activeScreen} {activeSubScreen && `/ ${activeSubScreen}`}
        </div>
      )}
    </main>
  );
};
