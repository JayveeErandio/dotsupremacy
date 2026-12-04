import { createContext, useEffect, useState } from "react";
import greenBall, { loadGreenBall } from "./assets/characters/green/loader";
import grayBall, { loadGrayBall } from "./assets/characters/gray/loader";

export const Provider = ({ children }) => {
  const [gameMode, setGameMode] = useState("mainMenu");

  useEffect(() => {
    loadGreenBall().then(() => {
      //console.log("All loaded SVG Green:", greenBall);
    });
    loadGrayBall().then(() => {
      //console.log("All loaded SVG Gray:", grayBall);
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
