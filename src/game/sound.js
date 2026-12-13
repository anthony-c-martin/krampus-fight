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

  bedtimeChime(muted) {
    if (muted) return;
    playTone({ freqStart: 659, freqEnd: 659, duration: 0.14, type: "sine", gain: 0.06, delay: 0 });
    playTone({ freqStart: 523, freqEnd: 523, duration: 0.18, type: "sine", gain: 0.06, delay: 0.12 });
    playTone({ freqStart: 392, freqEnd: 392, duration: 0.25, type: "triangle", gain: 0.05, delay: 0.25 });
  },

  levelUp(muted) {
    if (muted) return;
    const notes = [392, 494, 587, 784, 988];
    notes.forEach((n, i) => {
      playTone({ freqStart: n, freqEnd: n * 1.03, duration: 0.12, type: "square", gain: 0.08, delay: i * 0.075 });
    });
  },

  thunder(muted) {
    if (muted) return;
    playTone({ freqStart: 78, freqEnd: 34, duration: 0.42, type: "sawtooth", gain: 0.06, delay: 0 });
    playTone({ freqStart: 56, freqEnd: 28, duration: 0.55, type: "triangle", gain: 0.07, delay: 0.12 });
  },

  boxingBell(muted) {
    if (muted) return;
    for (let i = 0; i < 3; i++) {
      playTone({ freqStart: 1320, freqEnd: 1300, duration: 0.18, type: "sine", gain: 0.09, delay: i * 0.16 });
      playTone({ freqStart: 1980, freqEnd: 1960, duration: 0.14, type: "triangle", gain: 0.05, delay: i * 0.16 });
    }
  },

  punchHit(muted) {
    if (muted) return;
    playTone({ freqStart: 220, freqEnd: 55, duration: 0.14, type: "sawtooth", gain: 0.12 });
    playTone({ freqStart: 540, freqEnd: 160, duration: 0.08, type: "square", gain: 0.09, delay: 0.02 });
  },

  punchBlock(muted) {
    if (muted) return;
    playTone({ freqStart: 420, freqEnd: 280, duration: 0.08, type: "triangle", gain: 0.09 });
  },

  koFanfare(muted) {
    if (muted) return;
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((n, i) => {
      playTone({ freqStart: n, freqEnd: n * 1.02, duration: 0.14, type: "square", gain: 0.08, delay: i * 0.09 });
    });
  },
};

// Dynamic spooky 8-bit background music engine (Village tension + Home eerie music box + Santa Boxing Boss!)
const BOXING_BASS = [110.0, 110.0, 130.81, 146.83, 110.0, 110.0, 164.81, 146.83];
const BOXING_LEAD = [
  440.0, 0, 523.25, 440.0, 587.33, 0, 523.25, 440.0,
  659.25, 0, 587.33, 523.25, 493.88, 440.0, 392.0, 0,
];
const VILLAGE_BASS = [146.83, 146.83, 174.61, 164.81, 146.83, 138.59, 146.83, 110.0]; // D3 harmonic minor
const VILLAGE_LEAD = [
  293.66, 0, 349.23, 329.63, 293.66, 277.18, 293.66, 0,
  440.0, 0, 466.16, 440.0, 349.23, 329.63, 277.18, 0,
];
const TENSION_NOTES = [293.66, 311.13, 293.66, 311.13]; // D4 - Eb4 ominous creep

// Soft, eerie haunted music-box melody in A minor / harmonic minor for Krampus's Home
const HOME_MUSIC_BOX = [
  440.0, 523.25, 659.25, 587.33, 523.25, 493.88, 440.0, 0,
  415.3, 493.88, 659.25, 523.25, 493.88, 440.0, 329.63, 0,
];
const HOME_BASS = [110.0, 0, 0, 0, 130.81, 0, 0, 0, 103.83, 0, 0, 0, 110.0, 0, 82.41, 0];

let bgmTimer = 0;
let bgmStep = 0;
let lastBgmScene = null;

function playMusicNote({ freq, duration, type, gain, detune = 0 }) {
  const ctx = getCtx();
  if (!ctx || ctx.state !== "running" || !freq) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (detune) osc.detune.setValueAtTime(detune, now);

  // Smooth gentle attack and decay so background music never clicks or overpowers SFX
  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.linearRampToValueAtTime(gain, now + 0.015);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(vol);
  vol.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const bgm = {
  reset() {
    bgmTimer = 0;
    bgmStep = 0;
    lastBgmScene = null;
  },

  tick(dt, { playing, muted, scene, proximity = 0 }) {
    if (!playing || muted) return;
    const ctx = getCtx();
    if (!ctx || ctx.state !== "running") return;

    if (scene !== lastBgmScene) {
      lastBgmScene = scene;
      bgmStep = 0;
      bgmTimer = 0.05;
    }

    bgmTimer -= dt;
    if (bgmTimer > 0) return;

    if (scene === "home") {
      // Soft, slow, slightly eerie music-box waltz inside Krampus's Home
      const stepDur = 0.38;
      bgmTimer = stepDur;

      const note = HOME_MUSIC_BOX[bgmStep % HOME_MUSIC_BOX.length];
      const bass = HOME_BASS[bgmStep % HOME_BASS.length];

      if (note) {
        playMusicNote({ freq: note, duration: 0.65, type: "sine", gain: 0.032 });
        // Tiny detuned overtone for that haunted music-box shimmer
        playMusicNote({ freq: note * 2, duration: 0.35, type: "triangle", gain: 0.01, detune: -7 });
      }
      if (bass) {
        playMusicNote({ freq: bass, duration: 0.8, type: "triangle", gain: 0.028 });
      }
      bgmStep += 1;
      return;
    }

    if (scene === "boxing") {
      // Fast punchy 8-bit arcade boss-fight theme for 1-on-1 Santa Boxing!
      const stepDur = 0.15;
      bgmTimer = stepDur;
      const bass = BOXING_BASS[bgmStep % BOXING_BASS.length];
      const lead = BOXING_LEAD[bgmStep % BOXING_LEAD.length];
      if (bass) {
        playMusicNote({ freq: bass, duration: 0.13, type: "sawtooth", gain: 0.03 });
      }
      if (lead) {
        playMusicNote({ freq: lead, duration: 0.13, type: "square", gain: 0.024 });
      }
      bgmStep += 1;
      return;
    }

    // Snowy Village: spooky chiptune that grows faster and more ominous near naughty kids!
    const p = Math.max(0, Math.min(1, proximity));
    const stepDur = 0.28 - p * 0.11; // speeds up from 0.28s -> 0.17s as you close in
    bgmTimer = stepDur;

    const bassFreq = VILLAGE_BASS[bgmStep % VILLAGE_BASS.length];
    const leadFreq = VILLAGE_LEAD[bgmStep % VILLAGE_LEAD.length];

    // Deep ominous bass pulse (gets louder & lower-growl as Krampus gets closer!)
    if (bassFreq) {
      playMusicNote({
        freq: bassFreq * (p > 0.55 ? 0.5 : 1),
        duration: stepDur * 0.9,
        type: p > 0.45 ? "sawtooth" : "triangle",
        gain: 0.026 + p * 0.022,
      });
    }

    // Spooky melody line
    if (leadFreq) {
      playMusicNote({
        freq: leadFreq,
        duration: stepDur * 0.85,
        type: "triangle",
        gain: 0.024 * (1 - p * 0.25),
      });
    }

    // Ominous creeping minor-2nd tension heartbeat when getting close to a naughty kid!
    if (p > 0.25) {
      const tensionFreq = TENSION_NOTES[bgmStep % TENSION_NOTES.length];
      playMusicNote({
        freq: tensionFreq * 0.5,
        duration: stepDur * 0.65,
        type: "square",
        gain: (p - 0.25) * 0.024,
        detune: -5,
      });
    }

    bgmStep += 1;
  },
};
