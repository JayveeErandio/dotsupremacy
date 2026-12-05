// src/engine/soundEffects.js
import eatSoundUrl from "../assets/audios/eat.mp3"; // Matches your tense-music folder

const baseEatAudio = new Audio(eatSoundUrl);

export function playEatSound(volume = 0.8) {
  const sfx = baseEatAudio.cloneNode();
  sfx.volume = Math.max(0, Math.min(1, volume));
  sfx.play().catch(() => {
    // Ignore autoplay blocks before first user interaction
  });
}
