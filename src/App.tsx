import "./App.css";
import { ContextMenu } from "./component/Bar/ContextMenu";
import { Titlebar } from "./component/Bar/TitleMain";
import { Screens } from "./component/Screen/Screens";
import { Store } from "./store/store";

function App() {
  return (
    <div className="h-screen w-screen flex flex-col relative overflow-hidden bg-[var(--colour-back-1)] text-[var(--colour-front-1)]">
      <Titlebar />
      <div className="flex flex-1 relative">
        <Store>
          <Screens />
        </Store>
      </div>
      <ContextMenu />
    </div>
  );
}

export default App;
