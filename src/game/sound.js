// Tiny 8-bit chiptune sound effects using the Web Audio API (no external audio files needed)
// Includes iOS Safari unlock + audioSession playback support so sound works reliably on iPhones.

let audioCtx = null;
let unlocked = false;

function enableIOSPlaybackSession() {
  try {
    if (typeof navigator !== "undefined" && navigator.audioSession) {
      navigator.audioSession.type = "playback";
    }
  } catch {
    // Ignore on browsers that don't support navigator.audioSession
  }
}

function getCtx() {
  if (!audioCtx && typeof window !== "undefined") {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      enableIOSPlaybackSession();
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && (audioCtx.state === "suspended" || audioCtx.state === "interrupted")) {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function unlockAudio() {
  enableIOSPlaybackSession();
  const ctx = getCtx();
  if (!ctx) return;

  if (ctx.state === "suspended" || ctx.state === "interrupted") {
    ctx.resume().catch(() => {});
  }

  if (!unlocked) {
    try {
      // Play a silent 1-sample buffer synchronously inside the user gesture to unlock iOS Safari Web Audio
      const buffer = ctx.createBuffer(1, 1, 22050);
      const source = ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(ctx.destination);
      source.start(0);
      unlocked = true;
    } catch {
      // Will retry on next user gesture
    }
  }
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

  const schedule = () => {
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
  };

  if (ctx.state === "suspended" || ctx.state === "interrupted") {
    ctx.resume().then(schedule).catch(() => {});
  } else {
    schedule();
  }
}

export const sfx = {
  unlock: unlockAudio,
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

  homeArrival(muted) {
    if (muted) return;
    const notes = [330, 392, 494, 587, 659];
    notes.forEach((n, i) => {
      playTone({ freqStart: n, freqEnd: n * 1.02, duration: 0.12, type: "triangle", gain: 0.08, delay: i * 0.08 });
    });
  },

  jingleBell(muted) {
    if (muted) return;
    playTone({ freqStart: 1175, freqEnd: 1318, duration: 0.08, type: "sine", gain: 0.08, delay: 0 });
    playTone({ freqStart: 1397, freqEnd: 1568, duration: 0.1, type: "sine", gain: 0.08, delay: 0.07 });
    playTone({ freqStart: 1568, freqEnd: 1760, duration: 0.14, type: "triangle", gain: 0.07, delay: 0.14 });
  },

  reindeerAppear(muted) {
    if (muted) return;
    playTone({ freqStart: 440, freqEnd: 440, duration: 0.09, type: "square", gain: 0.07, delay: 0 });
    playTone({ freqStart: 330, freqEnd: 330, duration: 0.09, type: "square", gain: 0.07, delay: 0.1 });
    playTone({ freqStart: 587, freqEnd: 659, duration: 0.16, type: "square", gain: 0.08, delay: 0.2 });
  },

  bonk(muted) {
    if (muted) return;
    playTone({ freqStart: 320, freqEnd: 90, duration: 0.11, type: "square", gain: 0.1 });
    playTone({ freqStart: 620, freqEnd: 420, duration: 0.08, type: "triangle", gain: 0.08, delay: 0.03 });
  },

  reindeerDefeat(muted) {
    if (muted) return;
    const notes = [523, 659, 784, 1046];
    notes.forEach((n, i) => {
      playTone({ freqStart: n, freqEnd: n * 1.1, duration: 0.1, type: "square", gain: 0.08, delay: i * 0.06 });
    });
  },

  krampusBump(muted) {
    if (muted) return;
    playTone({ freqStart: 180, freqEnd: 75, duration: 0.16, type: "sawtooth", gain: 0.07 });
  },

  sleighTakeoff(muted) {
    if (muted) return;
    playTone({ freqStart: 220, freqEnd: 880, duration: 0.25, type: "triangle", gain: 0.09, delay: 0 });
    playTone({ freqStart: 440, freqEnd: 1320, duration: 0.22, type: "sine", gain: 0.07, delay: 0.1 });
  },

  choreSparkle(muted) {
    if (muted) return;
    playTone({ freqStart: 880, freqEnd: 1320, duration: 0.08, type: "sine", gain: 0.05 });
  },
};
