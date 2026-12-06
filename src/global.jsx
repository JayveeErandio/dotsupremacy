import { createContext, useEffect, useState } from "react";
import greenBall, { loadGreenBall } from "./assets/characters/green/loader";
import grayBall, { loadGrayBall } from "./assets/characters/gray/loader";
import redBall, { loadRedBall } from "./assets/characters/red/loader";
import blueBall, { loadBlueBall } from "./assets/characters/blue/loader";

export const Provider = ({ children }) => {
  const [gameMode, setGameMode] = useState("mainMenu");

  useEffect(() => {
    loadGreenBall().then(() => {
      //console.log("All loaded SVG Green:", greenBall);
    });
    loadGrayBall().then(() => {
      //console.log("All loaded SVG Gray:", grayBall);
    });
    loadRedBall().then(() => {
      //console.log("All loaded SVG Red:", redBall);
    });
    loadBlueBall().then(() => {
      //console.log("All loaded SVG Red:", blueBall);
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
