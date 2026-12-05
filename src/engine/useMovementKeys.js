// src/engine/useMovementKeys.js
import { useCallback, useEffect } from "react";

export function useMovementKeys(stateRef) {
  const resetKeys = useCallback(() => {
    stateRef.current.keys = {
      up: false,
      down: false,
      left: false,
      right: false,
      sprint: false,
    };
  }, [stateRef]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.repeat) return;
      const k = stateRef.current.keys;

      switch (event.code) {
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

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [stateRef]);

  return resetKeys;
}
