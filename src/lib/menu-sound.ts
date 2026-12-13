let audioContext: AudioContext | undefined;

/** A short crystal-like fashion sparkle, created only after a player clicks. */
export function playMenuSound(enabled: boolean) {
  if (!enabled || typeof window === "undefined" || !window.AudioContext) return;

  try {
    audioContext ??= new window.AudioContext();
    const context = audioContext;
    if (context.state === "closed") {
      audioContext = undefined;
      return;
    }
    if (context.state === "suspended") void context.resume().catch(() => {});

    const start = context.currentTime;
    [1174.66, 1479.98, 1760, 2349.32].forEach((frequency, index) => {
      const time = start + index * 0.035;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, time);
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.045 / (1 + index * 0.3), time + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.22);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(time);
      oscillator.stop(time + 0.24);
    });
  } catch {
    // Audio support must never prevent a menu action.
  }
}