import { invoke } from "@tauri-apps/api/core";
import "./App.css";
import { Titlebar } from "./component/Bar/TitleMain";
import { Screens } from "./component/Screens";
import { Store } from "./store/store";

function App() {
  return (
    <div className="h-screen w-screen flex flex-col relative overflow-hidden bg-[var(--colour-back-1)] text-[var(--colour-front-1)]">
      <Titlebar />
      <div className="flex flex-1 relative">
        <Store>
          <Screens />
          {/* add screen history ,in utils*/}
        </Store>
      </div>
    </div>
  );
}

export default App;
