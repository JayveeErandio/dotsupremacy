import { useContext, useState, useEffect, useRef } from "react";
import { Global } from "../global";
import ButtonNavigate from "../elements/ButtonNavigate";
import greenBall from "../assets/characters/green/loader";
import angleStretch from "../assets/characters/stretch";

function StartPage() {
  const [isPaused, setIsPaused] = useState(false);
  const [sprintLevel, setSprintLevel] = useState(100);
  const { setGameMode } = useContext(Global);
  const canvasRef = useRef(null);

  // Canvas resize
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    setTimeout(function () {
      angleStretch(ctx, greenBall.body, 0, 0, 400, 400, 0, 1.2);
      ctx.drawImage(greenBall.eyeballs, 0, 0, 400, 400);
      ctx.drawImage(greenBall.pupils, 12, 0, 400, 400);
      ctx.drawImage(greenBall.eyelid, 0, 0, 400, 400);
      ctx.drawImage(greenBall.outline, 0, 0, 400, 400);
      ctx.drawImage(greenBall.eyebrows, 0, 0, 400, 400);
    }, 3000);

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    handleResize();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  // Events
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat) return;
      switch (event.code) {
        case "Space":
          setIsPaused((prev) => !prev);
          break;
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="fixed inset-0 block -z-10"></canvas>
      <p>Sprint Level: {sprintLevel}</p>
      <div
        className={
          (isPaused
            ? "opacity-100 visible pointer-events-auto"
            : "opacity-0 invisible pointer-events-none") +
          " transition duration-200 fixed w-full h-full top-0 bg-black/50"
        }
      >
        <div className="absolute top-1/2 left-1/2 -translate-1/2 text-center gap-5 flex flex-col">
          <p className="text-2xl text-white">Paused</p>
          <div>
            <ButtonNavigate
              text="Resume"
              style="w-full"
              event={() => {
                setIsPaused(false);
              }}
            />
            <ButtonNavigate
              text="Main Menu"
              style="w-full"
              event={() => {
                setGameMode("mainMenu");
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}

export default StartPage;
