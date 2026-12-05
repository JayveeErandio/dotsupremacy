// src/engine/dangerAudio.js
import tenseMusicUrl from "../assets/audios/nearRed.mp3"; // <-- Update to your audio file path

class DangerAudioManager {
  constructor() {
    this.audio = new Audio(tenseMusicUrl);
    this.audio.loop = true; // Continuously plays while a red is nearby
    this.audio.volume = 0;
    this.isActive = false;
  }

  /**
   * Call every frame in your game loop
   * @param {Object} player - stateRef.current
   * @param {Array} entities - stateRef.current.entities
   * @param {number} dt - Delta time in seconds
   */
  update(player, entities, dt) {
    const sizeAdvantage = 1.1; // Only dangerous reds that can eat you
    const playerRadius = Math.cbrt(player.score) * 0.5;

    let highestDanger = 0; // 0 = safe/far, 1 = right next to you

    // 1. Scan all active entities for the most threatening nearby red
    for (const ent of entities) {
      if (ent.type !== "red") continue;
      if (player.score * sizeAdvantage >= ent.score) continue; // Ignore smaller/equal reds

      const entRadius = Math.cbrt(ent.score) * 0.5;
      const dist = Math.hypot(ent.x - player.posX, ent.y - player.posY);

      // Edge-to-edge distance (0 when touching, positive when separated)
      const edgeDist = Math.max(0, dist - (playerRadius + entRadius));

      // Max detection radius where music starts fading in (matches red's chase range)
      const maxDetectDist = (playerRadius + entRadius) * 3;

      if (maxDetectDist > edgeDist) {
        // 0 at outer edge -> 1 when touching
        const proximity = 1 - edgeDist / maxDetectDist;
        if (proximity > highestDanger) {
          highestDanger = proximity;
        }
      }
    }

    // 2. Active danger: start from 0:00 if just triggered, and scale volume by proximity
    if (highestDanger > 0.01) {
      if (!this.isActive) {
        this.isActive = true;
        this.audio.currentTime = 0; // Always start from 0 timestamp on new encounter
        this.audio.play().catch(() => {
          // Browser blocked autoplay before first click/keypress; will retry next frame
          this.isActive = false;
        });
      }

      // Smooth volume glide toward target proximity (squared curve feels more dramatic up close)
      const targetVol = Math.min(1, Math.pow(highestDanger, 1.3));
      const smooth = Math.min(1, 8 * dt);
      this.audio.volume += (targetVol - this.audio.volume) * smooth;
    } else if (this.isActive) {
      // 3. Escaped / no nearby red: fade out quickly and stop
      this.audio.volume = Math.max(0, this.audio.volume - 3.0 * dt);

      if (0.01 >= this.audio.volume) {
        this.stop();
      }
    }
  }

  // Pause audio when the game pauses (keeps current timestamp so it resumes seamlessly)
  pause() {
    if (!this.audio.paused) {
      this.audio.pause();
    }
  }

  // Stop completely & reset to 0:00 when escaped or leaving the game page
  stop() {
    this.isActive = false;
    this.audio.pause();
    this.audio.currentTime = 0;
    this.audio.volume = 0;
  }
}

const dangerAudio = new DangerAudioManager();
export default dangerAudio;
