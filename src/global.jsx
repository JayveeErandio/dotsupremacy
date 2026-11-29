import { createContext, useEffect, useState } from "react";
import greenBall, { loadGreenBall } from "./assets/characters/green/loader";

export const Provider = ({ children }) => {
  const [gameMode, setGameMode] = useState("mainMenu");

  useEffect(() => {
    loadGreenBall().then(() => {
      console.log("All loaded SVG Green:", greenBall);
    });
  }, []);

  return (
    <Global.Provider
      value={{
        gameMode,
        setGameMode,
      }}
    >
      {children}
    </Global.Provider>
  );
};

export const Global = createContext();
