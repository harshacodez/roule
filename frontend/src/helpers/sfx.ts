import { Howl, Howler } from "howler";
import { useSoundStore } from "@/stores/soundStore";

/**
 * Set when the user has performed a gesture (join, start, roll, etc.).
 * Used only to gate **automatic** sounds (e.g. `your_turn` from the store), not button-driven SFX.
 */
let audioUnlocked = false;

/**
 * Call after a user gesture (join lobby, start game, roll dice, game code join, etc.).
 * Resumes Howler’s AudioContext when the browser has suspended it.
 */
export function unlockGameAudio(): void {
  audioUnlocked = true;
  try {
    void Howler?.ctx?.resume?.();
  } catch {
    /* ignore */
  }
}

export function isGameAudioUnlocked(): boolean {
  return audioUnlocked;
}

const sfxCache = new Map<string, Howl>();

/**
 * Plays a one-shot SFX. Never throws — gameplay must not depend on audio.
 * Automatic / non-gestured callers should use `isGameAudioUnlocked()` before calling for sounds
 * that browsers block without prior interaction (see `gameStore` `your_turn`).
 */
export default function playSfx(audio: string) {
  try {
    const { volume, isSoundEnabled } = useSoundStore.getState();
    if (!isSoundEnabled) return;

    let howl = sfxCache.get(audio);
    if (!howl) {
      howl = new Howl({
        src: [`/roule_sfx/${audio}.ogg`],
        volume: volume / 100,
      });
      sfxCache.set(audio, howl);
    } else {
      howl.volume(volume / 100);
    }

    howl.play();
  } catch {
    /* ignore */
  }
}
