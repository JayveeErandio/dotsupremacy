import "./App.css";
import { useContext, useState } from "react";
import { Global } from "./global";
import MainMenuPage from "./pages/MainMenuPage";
import StartPage from "./pages/StartPage";

function App() {
  const { gameMode } = useContext(Global);

  switch (gameMode) {
    case "mainMenu":
      return <MainMenuPage />;
    case "start":
      return <StartPage />;
  }
}

export default App;
