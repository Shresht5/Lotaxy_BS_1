import { useState } from "react";

export const Account = ({
  onNavigate,
  activeScreen,
  activeSubScreen,
}: {
  onNavigate?: (screenName: string, subScreenName?: string) => void;
  activeScreen: string;
  activeSubScreen: string;
}) => {
  const [name, setName] = useState("");
  return (
    <div>
      <div>
        <input
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        ></input>
        <h1>{name}</h1>
      </div>
    </div>
  );
};
