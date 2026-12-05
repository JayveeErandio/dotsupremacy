// src/engine/gameControls.js
import { useEffect } from "react";

export function gameControls(stateRef, setIsPaused) {
  useEffect(() => {
    const resetKeys = () => {
      stateRef.current.keys = {
        up: false,
        down: false,
        left: false,
        right: false,
        sprint: false,
      };
    };

    const handleKeyDown = (event) => {
      if (event.repeat) return;
      const k = stateRef.current.keys;

      switch (event.code) {
        case "Space":
          event.preventDefault();
          setIsPaused((prev) => !prev);
          break;
        case "KeyW":
        case "ArrowUp":
          k.up = true;
          break;
        case "KeyS":
        case "ArrowDown":
          k.down = true;
          break;
        case "KeyA":
        case "ArrowLeft":
          k.left = true;
          break;
        case "KeyD":
        case "ArrowRight":
          k.right = true;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          k.sprint = true;
          break;
      }
    };

    const handleKeyUp = (event) => {
      const k = stateRef.current.keys;

      switch (event.code) {
        case "KeyW":
        case "ArrowUp":
          k.up = false;
          break;
        case "KeyS":
        case "ArrowDown":
          k.down = false;
          break;
        case "KeyA":
        case "ArrowLeft":
          k.left = false;
          break;
        case "KeyD":
        case "ArrowRight":
          k.right = false;
          break;
        case "ShiftLeft":
        case "ShiftRight":
          k.sprint = false;
          break;
      }
    };

    const handleAutoPause = () => {
      resetKeys();
      setIsPaused(true);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) handleAutoPause();
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", handleAutoPause);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", handleAutoPause);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [stateRef, setIsPaused]);
}
