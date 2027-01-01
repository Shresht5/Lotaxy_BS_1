import React from "react";
import { Portal } from "../../screens/Portal";
import { Contacts } from "../../screens/client/Contacts";
import { Payments } from "../../screens/ledger/Payments";
import { Attendances } from "../../screens/people/Attendance";
import { Billings } from "../../screens/orders/Billings";
import { Employees } from "../../screens/people/Employee";
import { Jobs } from "../../screens/making/Jobs";
import { PartyFollowups } from "../../screens/client/PartyFollowups";
import { Payrolls } from "../../screens/people/Payrolls";
import { Products } from "../../screens/stocks/Products";
import { StockLedgers } from "../../screens/stocks/StockLedgers";
import { Settings } from "../../screens/Settings";

export interface ScreenContentProps {
  activeScreen: string;
  activeSubScreen: string;
  onNavigate: (screenName: string, subScreenName?: string) => void;
}

const SCREEN_REGISTRY: Record<
  string,
  React.ComponentType<ScreenContentProps>
> = {
  Portal: ({ onNavigate }) => <Portal onNavigate={onNavigate} />,
  "Ledger/Accounts": Payments,
  "Client/Contacts": Contacts,
  "Client/FollowUp": PartyFollowups,
  "Stocks/Products": Products,
  "Stocks/StockLog": StockLedgers,
  "People/Presence": Attendances,
  "People/Employee": Employees,
  "People/Payrolls": Payrolls,
  "Orders/Estimate": Billings,
  "Making/WorkOrdr": Jobs,
  Setting: Settings,
};

const PlaceholderScreen = ({
  activeScreen,
  activeSubScreen,
}: Pick<ScreenContentProps, "activeScreen" | "activeSubScreen">) => (
  <div className="rounded-lg border border-[var(--colour-back-2)] p-6 text-xs">
    {activeScreen} {activeSubScreen && `/ ${activeSubScreen}`}
  </div>
);

export const ScreenContent = ({
  activeScreen,
  activeSubScreen,
  onNavigate,
}: ScreenContentProps) => {
  const routeKey = activeSubScreen
    ? `${activeScreen}/${activeSubScreen}`
    : activeScreen;

  const ActiveComponent = SCREEN_REGISTRY[routeKey] || PlaceholderScreen;

  return (
    <main className="h-[calc(100vh-36px)] w-full flex-1 overflow-y-auto p-4">
      <ActiveComponent
        activeScreen={activeScreen}
        activeSubScreen={activeSubScreen}
        onNavigate={onNavigate}
      />
    </main>
  );
};
