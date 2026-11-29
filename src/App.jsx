import { useContext, useState } from "react";
import "./App.css";
import { Global } from "./global";

function App() {
  const { score } = useContext(Global);

  return (
    <>
      <canvas></canvas>
      <p>ASOOO {score}</p>
    </>
  );
}

export default App;
