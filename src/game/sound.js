// Tiny 8-bit chiptune sound effects using the Web Audio API (no external audio files needed)

let audioCtx = null;

function getCtx() {
  if (!audioCtx && typeof window !== "undefined") {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone({
  freqStart,
  freqEnd,
  duration = 0.12,
  type = "square",
  gain = 0.08,
  delay = 0,
}) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }

  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.001, now + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration);
}

export const sfx = {
  yoink(muted) {
    if (muted) return;
    playTone({ freqStart: 220, freqEnd: 680, duration: 0.14, type: "square", gain: 0.09 });
    playTone({ freqStart: 520, freqEnd: 880, duration: 0.1, type: "triangle", gain: 0.08, delay: 0.09 });
  },

  grabMiss(muted) {
    if (muted) return;
    playTone({ freqStart: 260, freqEnd: 120, duration: 0.1, type: "triangle", gain: 0.06 });
  },

  niceKid(muted) {
    if (muted) return;
    playTone({ freqStart: 523, freqEnd: 523, duration: 0.09, type: "sine", gain: 0.08, delay: 0 });
    playTone({ freqStart: 659, freqEnd: 659, duration: 0.09, type: "sine", gain: 0.08, delay: 0.08 });
    playTone({ freqStart: 784, freqEnd: 784, duration: 0.14, type: "sine", gain: 0.08, delay: 0.16 });
  },

  deliver(muted) {
    if (muted) return;
    const notes = [392, 523, 659, 784, 1046];
    notes.forEach((n, i) => {
      playTone({ freqStart: n, freqEnd: n * 1.03, duration: 0.11, type: "square", gain: 0.07, delay: i * 0.07 });
    });
  },

  stomp(muted) {
    if (muted) return;
    playTone({ freqStart: 95, freqEnd: 55, duration: 0.06, type: "triangle", gain: 0.04 });
  },

  roundOver(muted) {
    if (muted) return;
    const notes = [523, 659, 784, 659, 1046];
    notes.forEach((n, i) => {
      playTone({ freqStart: n, freqEnd: n, duration: 0.14, type: "square", gain: 0.07, delay: i * 0.11 });
    });
  },
};
