// src/pages/StartPage.jsx
import { useRef, useState, useEffect } from "react";
import dangerAudio from "../engine/dangerAudio.js";
import { playEatSound } from "../engine/soundEffects.js";
import GameWorld from "../engine/GameWorld.jsx";
import SprintButton from "../elements/SprintButton";
import sprintIcon from "../assets/icons/sprintIcon.svg";
import grayBall from "../assets/characters/gray/loader";
import maps from "../maps";
import entityTypes from "../behaviors";
import { updateAndMaintainEntities } from "../behaviors/spawner";
import { resolveEating } from "../behaviors/collision";
import { updatePlayer } from "../engine/playerLogic";
import {
  drawBall,
  getWobbleIntensity,
  getBlinkScale,
} from "../engine/ballRenderer";
import { useMovementKeys } from "../engine/useMovementKeys"; // Same keydown/keyup hook without Space/pause
import { ERAS, getEraIndex } from "../engine/eraSystem.js";
import Leaderboard from "../elements/Leaderboard.jsx";

const MOCK_PLAYERS = [
  { id: "p1", username: "CraigRandi", score: 20700000 },
  { id: "p2", username: "CraigRandi", score: 20700 },
  { id: "p3", username: "DotHunter", score: 450 },
  { id: "p4", username: "TinyBlob", score: 15 },
];

export default function StartPage() {
  const [sprintLevel, setSprintLevel] = useState(100);
  const [hudScore, setHudScore] = useState(1);
  // Optional account username (null = displays "You", string = displays "JeviRandio (You)")
  const accountUsername = null;

  const stateRef = useRef({
    posX: 0,
    posY: 0,
    score: 1,
    visualScore: 1,
    cameraZoom: 1,
    keys: { up: false, down: false, left: false, right: false, sprint: false },
    sprintTimeLeft: 3.0,
    maxSprintTime: 3.0,
    sprintSpeed: 1.8,
    isExhausted: false,
    wobbleTimer: 0,
    wobbleAngle: 0,
    lookX: 1,
    lookY: 0,
    idleLookX: 1,
    idleLookY: 0,
    idleLookTimer: 1.5,
    entities: [],
    eraIndex: 0,
    eraName: "Unit Era",
    eraPromoted: false, // Flips to true on the exact frame a new era is reached
    // ... rest of your existing fields
  });

  useEffect(() => {
    return () => {
      dangerAudio.stop();
    };
  }, []);

  const resetKeys = useMovementKeys(stateRef);

  const handleTick = (ctx, dt) => {
    const s = stateRef.current;
    s.eraPromoted = false; // Reset single-frame trigger flag

    updatePlayer(s, dt, (pct) =>
      setSprintLevel((prev) => (prev !== pct ? pct : prev)),
    );
    const { width, height } = ctx.canvas;
    const responsiveBasePx = Math.min(
      120,
      Math.max(48, Math.min(width, height) * 0.13),
    );
    const zoom = (responsiveBasePx / Math.cbrt(s.visualScore)) * s.cameraZoom;

    updateAndMaintainEntities(
      s.entities,
      dt,
      s,
      ctx.canvas.width,
      ctx.canvas.height,
      zoom,
      8,
    );

    const { playerEaten, scoreChanged, eatAngle } = resolveEating(
      s,
      s.entities,
    );

    if (eatAngle !== null) {
      s.wobbleTimer = 0.45;
      s.wobbleAngle = eatAngle;
      playEatSound(); // Plays only when the player eats!
    }
    if (scoreChanged) {
      setHudScore(s.score);
      const newEraIndex = getEraIndex(s.score);
      if (newEraIndex > s.eraIndex) {
        s.eraIndex = newEraIndex;
        s.eraName = ERAS[newEraIndex].name;
        s.eraPromoted = true;
      }
    }

    if (playerEaten) {
      s.score = 1;
      s.visualScore = 1;
      s.eraIndex = 0;
      s.eraName = ERAS[0].name;
      s.eraPromoted = false;
      s.posX = 0;
      s.posY = 0;
      setHudScore(1);
    }

    maps.grid.draw(ctx, s.posX, s.posY, s.visualScore, s.cameraZoom);

    for (const ent of s.entities) {
      drawBall(
        ctx,
        entityTypes[ent.type].assets,
        ent.x,
        ent.y,
        ent.score,
        s.posX,
        s.posY,
        zoom,
        ent.wobbleAngle,
        getWobbleIntensity(ent, dt),
        ent.lookX ?? 0,
        ent.lookY ?? 0,
        getBlinkScale(ent, dt, ent.lookY ?? 0),
      );
    }

    drawBall(
      ctx,
      grayBall,
      s.posX,
      s.posY,
      s.visualScore,
      s.posX,
      s.posY,
      zoom,
      s.wobbleAngle,
      getWobbleIntensity(s, dt),
      s.lookX,
      s.lookY,
      getBlinkScale(s, dt),
    );

    dangerAudio.update(s, s.entities, dt);
  };

  return (
    <GameWorld
      onTick={handleTick}
      onPause={() => {
        resetKeys();
        dangerAudio.pause();
      }}
      onJoystickMove={({ x, y }) => {
        stateRef.current.joyX = x;
        stateRef.current.joyY = y;
      }}
    >
      <Leaderboard
        otherPlayers={MOCK_PLAYERS}
        playerScore={hudScore}
        accountUsername={accountUsername}
      />
      <SprintButton
        sprintLevel={sprintLevel}
        isExhausted={stateRef.current.isExhausted}
        iconSrc={sprintIcon}
        onSprintStart={() => {
          stateRef.current.keys.sprint = true;
        }}
        onSprintEnd={() => {
          stateRef.current.keys.sprint = false;
        }}
      />
    </GameWorld>
  );
}
