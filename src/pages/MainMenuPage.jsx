import { useContext } from "react";
import { Global } from "../global";
import ButtonNavigate from "../elements/ButtonNavigate";

function MainMenuPage() {
  const { setGameMode } = useContext(Global);

  return (
    <>
      <canvas></canvas>
      <div className="bg-black/50">
        <ButtonNavigate
          text="Start"
          event={() => {
            setGameMode("start");
          }}
        />
        <ButtonNavigate text="Mini Games" />
        <ButtonNavigate text="Use Account" />
      </div>
    </>
  );
}

export default MainMenuPage;
