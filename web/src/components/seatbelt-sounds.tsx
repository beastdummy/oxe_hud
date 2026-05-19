import { useNuiEvent } from "@/hooks/useNuiEvent";

type SeatbeltSoundPayload = {
  url: string;
  volume?: number;
  kind?: "buckle" | "unbuckle" | "warning";
};

let warningAudio: HTMLAudioElement | null = null;

function stopWarningAudio() {
  if (!warningAudio) return;
  warningAudio.pause();
  warningAudio.currentTime = 0;
  warningAudio = null;
}

/** Reproduce audio desde `oxe_hud/sounds/` (ruta NUI). */
export function SeatbeltSounds() {
  useNuiEvent("sound::seatbelt::stop", () => {
    stopWarningAudio();
  });

  useNuiEvent<SeatbeltSoundPayload>("sound::seatbelt::play", ({ url, volume = 0.4, kind }) => {
    if (!url) return;

    if (kind === "warning") {
      stopWarningAudio();
      const audio = new Audio(url);
      audio.volume = Math.min(1, Math.max(0, volume));
      warningAudio = audio;
      void audio.play().catch(() => {
        if (warningAudio === audio) warningAudio = null;
      });
      return;
    }

    if (kind === "buckle") {
      stopWarningAudio();
    }

    const audio = new Audio(url);
    audio.volume = Math.min(1, Math.max(0, volume));
    void audio.play().catch(() => {});
  });

  return null;
}
