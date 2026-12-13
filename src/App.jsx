import React, { useEffect, useRef, useState } from "react";
import changelogRaw from "../CHANGELOG.md?raw";
import {
  BASKET_KID_HEAD,
  BAT_1,
  BAT_2,
  BAT_PALETTE,
  BED_PALETTES,
  BED_SPRITE,
  BOXER_KRAMPUS_BLOCK,
  BOXER_KRAMPUS_IDLE,
  BOXER_KRAMPUS_PUNCH,
  BROCCOLI_PALETTE,
  BROCCOLI_SPRITE,
  BROOM_PALETTE,
  BROOM_SPRITE,
  CANDY_CANE,
  CANDY_CANE_PALETTE,
  CAULDRON_PALETTE,
  CAULDRON_SPRITE,
  CHAIR_PALETTE,
  CHAIR_SPRITE,
  COTTAGE,
  COTTAGE_PALETTE,
  FIREPLACE_1,
  FIREPLACE_2,
  FIREPLACE_PALETTE,
  HALO_PALETTE,
  HALO_SPRITE,
  KID_OUTFITS,
  KID_WALK_1,
  KID_WALK_2,
  KRAMPUS_GRAB,
  KRAMPUS_PALETTE,
  KRAMPUS_WALK_1,
  KRAMPUS_WALK_2,
  KRAMPUS_WOLF_1,
  KRAMPUS_WOLF_2,
  KRAMPUS_WOLF_GRAB,
  MOP_PALETTE,
  MOP_SPRITE,
  NICE_KID_OUTFIT,
  PINE_PALETTE,
  PINE_TREE,
  RAINBOW_COLORS,
  REINDEER_HIT_PALETTE,
  REINDEER_PALETTE,
  REINDEER_WALK_1,
  REINDEER_WALK_2,
  SANTA_BOXER_IDLE,
  SANTA_BOXER_KO,
  SANTA_BOXER_PUNCH,
  SANTA_BOXER_WINDUP,
  SANTA_HIT_PALETTE,
  SANTA_PALETTE,
  SKULL_PALETTE,
  SKULL_SPRITE,
  SLEIGH,
  SLEIGH_PALETTE,
  SLEEPING_KID_HEAD,
  SPIDER_PALETTE,
  SPIDER_SPRITE,
  STOCKING_PALETTE,
  STOCKING_SPRITE,
  TALL_FOREST_PALETTE,
  TALL_FOREST_TREE,
  TOOTHBRUSH_PALETTE,
  TOOTHBRUSH_SPRITE,
  TORCH_1,
  TORCH_2,
  TORCH_PALETTE,
  WOLF_KRAMPUS_PALETTE,
  drawRainbowBoxerKrampus,
  drawRainbowKrampus,
  drawSprite,
} from "./game/sprites.js";
import { bgm, sfx } from "./game/sound.js";

const GAME_W = 360;
const GAME_H = 220;
const RENDER_SCALE = 2;
const YARD_TOP = 72;
const YARD_BOTTOM = GAME_H - 22;
const BASKET_CAPACITY = 3;
const ROUND_SECONDS = 60;

const LEVELS = [
  {
    id: 1,
    name: "SNOWY VILLAGE",
    theme: "village",
    goalKids: 6,
    kidSpeedMult: 1.0,
    reindeerSpeed: 48,
    obstacles: [],
  },
  {
    id: 2,
    name: "FOREST CHASE",
    theme: "forest",
    goalKids: 6,
    kidSpeedMult: 1.24,
    reindeerSpeed: 56,
    obstacles: [
      { x: 126, y: 112, kind: "tree", radius: 13 },
      { x: 214, y: 146, kind: "tree", radius: 13 },
      { x: 288, y: 110, kind: "tree", radius: 13 },
      { x: 162, y: 178, kind: "tree", radius: 13 },
      { x: 274, y: 180, kind: "tree", radius: 13 },
    ],
  },
  {
    id: 3,
    name: "CANDY CANE PEAK",
    theme: "peak",
    goalKids: 6,
    kidSpeedMult: 1.38,
    reindeerSpeed: 64,
    obstacles: [
      { x: 134, y: 126, kind: "candy", radius: 11 },
      { x: 222, y: 112, kind: "candy", radius: 11 },
      { x: 278, y: 164, kind: "candy", radius: 11 },
      { x: 176, y: 174, kind: "candy", radius: 11 },
    ],
  },
  {
    id: 4,
    name: "SANTA BOXING!",
    theme: "boxing",
    goalKids: 1,
    kidSpeedMult: 1.0,
    reindeerSpeed: 64,
    obstacles: [],
  },
];

const SANTA_QUIPS = [
  "HO HO... POW!",
  "NAUGHTY LIST!",
  "COOKIES POWER!",
  "CHIMNEY HOOK!",
];

function getLevelConfig(levelNum) {
  const base = LEVELS[(levelNum - 1) % LEVELS.length];
  const loopBonus = Math.floor((levelNum - 1) / LEVELS.length) * 0.15;
  return {
    ...base,
    levelNum,
    kidSpeedMult: base.kidSpeedMult + loopBonus,
    reindeerSpeed: base.reindeerSpeed + Math.floor((levelNum - 1) / LEVELS.length) * 6,
  };
}

const NAUGHTY_QUIPS = [
  "NO BEDTIME!",
  "ATE COOKIES!",
  "HID BROCCOLI!",
  "DREW ON WALL!",
  "STOLE HAT!",
  "JUMPED ON BED!",
  "NO HOMEWORK!",
  "SNOWBALL!",
  "ATE RAW GINGERBREAD!",
  "LEFT FROZEN PEAS!",
  "ATE THE CRAYONS!",
];

const NICE_QUIPS = [
  "BRUSHED TEETH!",
  "SHARED TOYS!",
  "ATE VEGGIES!",
  "TIDIED ROOM!",
];

const HOME_CHORES = [
  { id: "sweep", label: "SWEEPING FLOOR!" },
  { id: "brush", label: "BRUSHING TEETH!" },
  { id: "broccoli", label: "CHOMPING BROCCOLI!" },
  { id: "mop", label: "MOPPING FLOOR!" },
];

// Cozy pixel beds flanking the fireplace in Krampus's Home
const HOME_BEDS = [
  { x: 48, y: 88, paletteIdx: 0 },
  { x: 84, y: 88, paletteIdx: 1 },
  { x: 214, y: 88, paletteIdx: 2 },
  { x: 250, y: 88, paletteIdx: 3 },
];

const PANIC_QUIPS = ["EEK!", "AAAH!", "NOOO!", "HEEHEE!"];
const YOINK_QUIPS = ["YOINK!", "GOTCHA!", "IN THE BASKET!", "BWAHAHA!"];
const REINDEER_QUIPS = [
  "SANTA SENT ME!",
  "LEAVE THOSE KIDS!",
  "HOOF KICK!",
  "NO KRAMPUS ALLOWED!",
];
const REINDEER_HIT_QUIPS = ["OUCH!", "MY ANTLERS!", "HEY! BONK!", "WOAH!"];

function parseIslaIdeas(md) {
  const ideas = [];
  let current = null;
  for (const line of md.split("\n")) {
    const titleMatch = line.match(/^- \*\*(.+?)\*\*/);
    if (titleMatch) {
      current = { title: titleMatch[1], details: [] };
      ideas.push(current);
    } else if (current && line.match(/^\s+- /)) {
      const clean = line
        .replace(/^\s+- /, "")
        .replace(/\*\*(.+?)\*\*/g, "$1")
        .replace(/\*(.+?)\*/g, "$1");
      current.details.push(clean);
    }
  }
  return ideas;
}

const ISLA_IDEAS = parseIslaIdeas(changelogRaw);

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function createSnowflakes(count) {
  return Array.from({ length: count }, () => ({
    x: rand(0, GAME_W),
    y: rand(0, GAME_H),
    speedY: rand(12, 28),
    speedX: rand(-6, 6),
    size: Math.random() < 0.7 ? 1 : 2,
  }));
}

function createStars(count) {
  return Array.from({ length: count }, () => ({
    x: Math.floor(rand(4, GAME_W - 4)),
    y: Math.floor(rand(4, 52)),
    phase: rand(0, Math.PI * 2),
  }));
}

function spawnKid(nextId, isNice = false, fromEdge = true) {
  const side = Math.random() < 0.5 ? "right" : "bottom";
  const x = fromEdge
    ? side === "right"
      ? GAME_W + 6
      : rand(95, GAME_W - 24)
    : rand(110, GAME_W - 30);
  const y = fromEdge
    ? side === "right"
      ? rand(YARD_TOP + 8, YARD_BOTTOM - 8)
      : GAME_H + 6
    : rand(YARD_TOP + 10, YARD_BOTTOM - 10);

  return {
    id: nextId,
    x,
    y,
    vx: rand(-24, 24),
    vy: rand(-14, 14),
    speed: isNice ? rand(24, 34) : rand(34, 52),
    facingLeft: Math.random() < 0.5,
    isNice,
    outfit: isNice ? NICE_KID_OUTFIT : pick(KID_OUTFITS),
    quip: isNice ? pick(NICE_QUIPS) : pick(NAUGHTY_QUIPS),
    panicTimer: 0,
    wanderTimer: rand(0.6, 2.0),
    animTimer: rand(0, 1),
    patCooldown: 0,
  };
}

export default function App() {
  const canvasRef = useRef(null);
  const keysRef = useRef(new Set());
  const pointerTargetRef = useRef(null);
  const mutedRef = useRef(false);

  const [mode, setMode] = useState("arcade"); // "arcade" | "endless"
  const [phase, setPhase] = useState("title"); // "title" | "playing" | "gameover"
  const [scene, setScene] = useState("village"); // "village" | "home"
  const [inSleigh, setInSleigh] = useState(false);
  const [showIdeas, setShowIdeas] = useState(false);
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState({
    score: 0,
    highScore: 0,
    scoopedTotal: 0,
    basketCount: 0,
    homeCount: 0,
    level: 1,
    levelName: "SNOWY VILLAGE",
    levelProgress: 0,
    levelGoal: 6,
    timeLeft: ROUND_SECONDS,
  });

  const stateRef = useRef(null);

  function initGameState(selectedMode, currentHighScore = 0) {
    let idCounter = 1;
    const kids = [];
    for (let i = 0; i < 6; i++) {
      kids.push(spawnKid(idCounter++, false, false));
    }
    kids.push(spawnKid(idCounter++, true, false));

    const lvl = getLevelConfig(1);
    return {
      mode: selectedMode,
      phase: "playing",
      scene: "village",
      level: 1,
      levelKidsDelivered: 0,
      pendingLevelUp: false,
      goHomeTimer: 0,
      nextKidId: idCounter,
      score: 0,
      highScore: currentHighScore,
      scoopedTotal: 0,
      timeLeft: ROUND_SECONDS,
      sleighDeliveredCount: 0,
      homeKids: [],
      krampus: {
        x: 78,
        y: 136,
        facingLeft: false,
        speed: 88,
        animTimer: 0,
        stompSoundTimer: 0,
        grabTimer: 0,
        grabCooldown: 0,
        hopTimer: 0,
        hurtCooldown: 0,
        knockVx: 0,
        knockVy: 0,
        inSleigh: false,
        sleighCooldown: 0,
        basket: [],
      },
      flyingHome: null,
      sleigh: {
        x: 10,
        y: 122,
        bounceTimer: 0,
      },
      reindeer: null,
      reindeerSpawnTimer: 9,
      forestLightning: 0,
      forestLightningTimer: 3.5,
      forestBoltX: 180,
      kids,
      particles: [],
      popups: [],
      snow: createSnowflakes(55),
      stars: createStars(34),
      obstacles: lvl.obstacles,
      spawnTimer: 1.5,
      clock: 0,
    };
  }

  function toggleSleigh() {
    const g = stateRef.current;
    if (!g || g.phase !== "playing" || g.scene !== "village" || g.flyingHome) return;
    if (getLevelConfig(g.level).theme === "forest") return;
    const k = g.krampus;
    k.inSleigh = !k.inSleigh;
    k.sleighCooldown = 0.6;
    k.hopTimer = 0.25;
    setInSleigh(k.inSleigh);

    if (k.inSleigh) {
      sfx.sleighTakeoff(mutedRef.current);
      g.popups.push({
        x: k.x,
        y: k.y - 28,
        text: "FLYING SLEIGH! ZOOM!",
        color: "#00d4ff",
        life: 1.1,
      });
      for (let p = 0; p < 16; p++) {
        g.particles.push({
          x: k.x + rand(-14, 14),
          y: k.y,
          vx: rand(-60, 60),
          vy: rand(-50, 20),
          color: RAINBOW_COLORS[p % RAINBOW_COLORS.length],
          size: 2,
          life: rand(0.35, 0.75),
        });
      }
    } else {
      sfx.stomp(mutedRef.current);
      g.popups.push({
        x: k.x,
        y: k.y - 22,
        text: "LANDED!",
        color: "#ffe066",
        life: 0.7,
      });
    }
  }

  function startFlightHome() {
    const g = stateRef.current;
    if (!g || g.scene !== "village" || g.flyingHome) return;
    if (getLevelConfig(g.level).theme === "forest") {
      enterKrampusHome();
      return;
    }
    const k = g.krampus;
    k.inSleigh = true;
    setInSleigh(true);
    g.goHomeTimer = 0;
    pointerTargetRef.current = null;
    g.flyingHome = {
      t: 0,
      duration: 1.15,
      startX: k.x,
      startY: k.y,
    };
    sfx.sleighTakeoff(mutedRef.current);
    g.popups.push({
      x: Math.min(GAME_W - 80, Math.max(80, k.x)),
      y: k.y - 30,
      text: "FLYING TO KRAMPUS'S HOME!",
      color: "#ffe600",
      life: 1.1,
    });
  }

  function enterKrampusHome() {
    const g = stateRef.current;
    if (!g || g.scene === "home") return;

    const k = g.krampus;
    const broughtCount = k.basket.length;
    const fullBonus = broughtCount >= BASKET_CAPACITY ? 250 : 0;
    const points = broughtCount * 75 + fullBonus;

    g.scene = "home";
    g.goHomeTimer = 0;
    g.flyingHome = null;
    k.inSleigh = false;
    setInSleigh(false);
    pointerTargetRef.current = null;
    setScene("home");

    if (broughtCount > 0) {
      g.score += points;
      if (g.score > g.highScore) g.highScore = g.score;
      g.sleighDeliveredCount += broughtCount;
      g.levelKidsDelivered += broughtCount;

      const curLvl = getLevelConfig(g.level);
      if (g.levelKidsDelivered >= curLvl.goalKids) {
        g.pendingLevelUp = true;
      }

      // Drop all kids from Krampus's basket into his cozy living room with clear chores!
      k.basket.forEach((item, idx) => {
        const chore = HOME_CHORES[(g.homeKids.length + idx) % HOME_CHORES.length];
        const isBroccoli = chore.id === "broccoli";
        g.homeKids.push({
          id: g.nextKidId++,
          x: isBroccoli ? rand(255, 290) : rand(108, 268),
          y: isBroccoli ? rand(132, 168) : rand(124, 184),
          vx: rand(-14, 14),
          vy: rand(-8, 8),
          facingLeft: isBroccoli ? false : Math.random() < 0.5,
          outfit: item.outfit,
          chore: chore.id,
          quip: chore.label,
          homeState: "chore", // "chore" | "walking_to_bed" | "sleeping"
          choreProgress: 0,
          choreDuration: rand(6.5, 9.0),
          bedSlot: null,
          bedTargetX: 0,
          bedTargetY: 0,
          zzzTimer: rand(0.6, 1.4),
          choreTimer: rand(0, 1.5),
          choreSparkleTimer: rand(0.3, 0.9),
          wanderTimer: rand(0.8, 2.2),
          animTimer: rand(0, 2),
          hopTimer: 0.35 + idx * 0.08,
        });
      });

      // Keep a lively crowd in the house (cap at 18 so it stays readable)
      if (g.homeKids.length > 18) {
        g.homeKids = g.homeKids.slice(-18);
      }

      k.basket = [];
    }

    // Place Krampus near the doorway inside his home
    k.x = 76;
    k.y = 148;
    k.facingLeft = false;
    k.hopTimer = 0.25;
    g.popups = [];
    g.particles = [];

    sfx.homeArrival(mutedRef.current);

    g.popups.push({
      x: GAME_W / 2,
      y: 78,
      text: g.pendingLevelUp
        ? `LEVEL ${g.level} CLEAR! NEXT: ${getLevelConfig(g.level + 1).name}!`
        : broughtCount > 0
          ? `CHORE TIME AT KRAMPUS'S LAIR! +${points}`
          : "WELCOME TO KRAMPUS'S LAIR!",
      color: g.pendingLevelUp ? "#38e54d" : "#ffe066",
      life: 2.0,
    });

    for (let p = 0; p < 20; p++) {
      g.particles.push({
        x: rand(110, 280),
        y: rand(110, 170),
        vx: rand(-55, 55),
        vy: rand(-80, -15),
        color: pick(["#ffe066", "#ff595e", "#52b788", "#4cc9f0", "#ffffff"]),
        size: 2,
        life: rand(0.5, 1.0),
      });
    }

    const activeLvl = getLevelConfig(g.level);
    setHud({
      score: g.score,
      highScore: g.highScore,
      scoopedTotal: g.scoopedTotal,
      basketCount: 0,
      homeCount: g.homeKids.length,
      level: g.level,
      levelName: activeLvl.name,
      levelProgress: Math.min(g.levelKidsDelivered, activeLvl.goalKids),
      levelGoal: activeLvl.goalKids,
      timeLeft: Math.ceil(g.timeLeft),
    });
  }

  function initBoxingMatch(levelNum) {
    const roundScale = Math.floor((levelNum - 1) / LEVELS.length);
    return {
      krampusX: 112,
      krampusHp: 100,
      krampusMaxHp: 100,
      krampusPunchTimer: 0,
      krampusPunchCooldown: 0,
      krampusHitFlash: 0,
      krampusBlocking: false,
      santaX: 248,
      santaHp: 100 + roundScale * 25,
      santaMaxHp: 100 + roundScale * 25,
      santaState: "idle", // "idle" | "windup" | "punch" | "stunned" | "ko"
      santaStateTimer: 1.3,
      santaHitFlash: 0,
      santaMoveDir: -1,
      santaQuip: "HO HO HO!",
      shakeTimer: 0,
      result: null, // null | "win" | "lose"
      resultTimer: 0,
      crowdSeed: Array.from({ length: 14 }, (_, i) => ({
        x: 24 + i * 24,
        color: RAINBOW_COLORS[i % RAINBOW_COLORS.length],
        phase: i * 0.7,
      })),
    };
  }

  function startSantaBoxing(g) {
    g.scene = "boxing";
    g.goHomeTimer = 0;
    g.flyingHome = null;
    g.krampus.inSleigh = false;
    setInSleigh(false);
    pointerTargetRef.current = null;
    g.popups = [];
    g.particles = [];
    g.boxing = initBoxingMatch(g.level);
    setScene("boxing");
    sfx.boxingBell(mutedRef.current);
    g.popups.push({
      x: GAME_W / 2,
      y: 78,
      text: "DING DING! BOX SANTA!",
      color: "#ffe600",
      life: 1.7,
    });
    const activeLvl = getLevelConfig(g.level);
    setHud({
      score: g.score,
      highScore: g.highScore,
      scoopedTotal: g.scoopedTotal,
      basketCount: 0,
      homeCount: g.homeKids.length,
      level: g.level,
      levelName: activeLvl.name,
      levelProgress: 0,
      levelGoal: activeLvl.goalKids,
      timeLeft: Math.ceil(g.timeLeft),
    });
  }

  function returnToVillage() {
    const g = stateRef.current;
    if (!g || g.scene === "village") return;

    // Advance to the next level and reset the 60s timer!
    if (g.pendingLevelUp) {
      g.pendingLevelUp = false;
      g.level += 1;
      g.levelKidsDelivered = 0;
      g.timeLeft = ROUND_SECONDS;
      const nextLvl = getLevelConfig(g.level);

      // Level 4 (and every 4th level): 1-on-1 Zoomed-In Boxing Match with Santa!
      if (nextLvl.theme === "boxing") {
        startSantaBoxing(g);
        return;
      }

      g.scene = "village";
      g.goHomeTimer = 0;
      g.flyingHome = null;
      pointerTargetRef.current = null;
      g.krampus.x = 78;
      g.krampus.y = 136;
      g.krampus.facingLeft = false;
      g.krampus.inSleigh = false;
      setInSleigh(false);
      g.popups = [];
      g.particles = [];
      setScene("village");

      g.obstacles = nextLvl.obstacles;
      g.reindeer = null;
      g.reindeerSpawnTimer = 6.5;
      // Spawn a fresh wave of faster naughty kids for the new level!
      g.kids = [];
      for (let i = 0; i < 6; i++) {
        const kid = spawnKid(g.nextKidId++, false, false);
        kid.speed *= nextLvl.kidSpeedMult;
        g.kids.push(kid);
      }
      g.kids.push(spawnKid(g.nextKidId++, true, false));

      sfx.levelUp(mutedRef.current);
      g.popups.push({
        x: GAME_W / 2,
        y: 92,
        text: `LEVEL ${g.level}: ${nextLvl.name}!`,
        color: "#38e54d",
        life: 2.2,
      });
      setHud({
        score: g.score,
        highScore: g.highScore,
        scoopedTotal: g.scoopedTotal,
        basketCount: 0,
        homeCount: g.homeKids.length,
        level: g.level,
        levelName: nextLvl.name,
        levelProgress: 0,
        levelGoal: nextLvl.goalKids,
        timeLeft: ROUND_SECONDS,
      });
      return;
    }

    g.scene = "village";
    g.goHomeTimer = 0;
    g.flyingHome = null;
    pointerTargetRef.current = null;
    g.krampus.x = 78;
    g.krampus.y = 136;
    g.krampus.facingLeft = false;
    g.krampus.inSleigh = false;
    setInSleigh(false);
    g.popups = [];
    g.particles = [];
    setScene("village");
    sfx.stomp(mutedRef.current);
  }

  function startGame(nextMode = mode) {
    sfx.unlock();
    bgm.reset();
    setMode(nextMode);
    const prevHigh = stateRef.current?.highScore ?? hud.highScore;
    stateRef.current = initGameState(nextMode, prevHigh);
    pointerTargetRef.current = null;
    setPhase("playing");
    setScene("village");
    setInSleigh(false);
    const lvl1 = getLevelConfig(1);
    setHud({
      score: 0,
      highScore: prevHigh,
      scoopedTotal: 0,
      basketCount: 0,
      homeCount: 0,
      level: 1,
      levelName: lvl1.name,
      levelProgress: 0,
      levelGoal: lvl1.goalKids,
      timeLeft: ROUND_SECONDS,
    });
  }

  function triggerScoop() {
    sfx.unlock();
    const g = stateRef.current;
    if (!g || g.phase !== "playing" || g.flyingHome) return;

    // Level 4: 1-on-1 Zoomed-In Boxing Match with Santa!
    if (g.scene === "boxing" && g.boxing) {
      const b = g.boxing;
      if (b.result === "lose") {
        startSantaBoxing(g);
        return;
      }
      if (b.result === "win" || b.krampusPunchCooldown > 0) return;

      b.krampusPunchTimer = 0.22;
      b.krampusPunchCooldown = 0.3;
      b.krampusBlocking = false;

      const dist = b.santaX - b.krampusX;
      if (dist <= 98) {
        const isCounter = b.santaState === "windup" || b.santaState === "stunned";
        const dmg = isCounter ? 15 : 10;
        b.santaHp = Math.max(0, b.santaHp - dmg);
        b.santaHitFlash = 0.22;
        b.shakeTimer = 0.16;
        b.santaX = Math.min(286, b.santaX + 16);
        g.score += isCounter ? 75 : 50;
        if (g.score > g.highScore) g.highScore = g.score;

        sfx.punchHit(mutedRef.current);
        g.popups.push({
          x: b.santaX - 10,
          y: 92,
          text: isCounter ? "COUNTER POW! -15!" : pick(["POW!", "WHAM!", "RAINBOW JAB!"]),
          color: isCounter ? "#ffe600" : "#ff66c4",
          life: 0.85,
        });

        for (let p = 0; p < 16; p++) {
          g.particles.push({
            x: b.santaX - 24,
            y: 132,
            vx: rand(-90, 90),
            vy: rand(-95, 20),
            color: RAINBOW_COLORS[p % RAINBOW_COLORS.length],
            size: 3,
            life: rand(0.3, 0.7),
          });
        }

        if (b.santaHp <= 0) {
          b.santaState = "ko";
          b.result = "win";
          b.resultTimer = 3.0;
          g.score += 1000;
          if (g.score > g.highScore) g.highScore = g.score;
          sfx.koFanfare(mutedRef.current);
          g.popups.push({
            x: GAME_W / 2,
            y: 74,
            text: "KO! KRAMPUS BEATS SANTA! +1000!",
            color: "#ffe600",
            life: 2.8,
          });
          for (let p = 0; p < 34; p++) {
            g.particles.push({
              x: b.santaX,
              y: 118,
              vx: rand(-120, 120),
              vy: rand(-130, -20),
              color: RAINBOW_COLORS[p % RAINBOW_COLORS.length],
              size: 3,
              life: rand(0.6, 1.3),
            });
          }
        }
      } else {
        sfx.grabMiss(mutedRef.current);
        g.popups.push({
          x: b.krampusX + 34,
          y: 112,
          text: "SWOOSH!",
          color: "#bde0fe",
          life: 0.45,
        });
      }
      return;
    }

    const k = g.krampus;
    if (k.grabCooldown > 0) return;

    k.grabTimer = 0.24;
    k.grabCooldown = 0.26;

    // Inside Krampus's Home: ring Krampus's jingle bell to boost and rotate chores!
    if (g.scene === "home") {
      sfx.jingleBell(mutedRef.current);
      k.hopTimer = 0.22;
      g.popups.push({
        x: k.x,
        y: k.y - 24,
        text: "JINGLE! CHORE BOOST!",
        color: "#ffe066",
        life: 1.0,
      });
      g.homeKids.forEach((hk, i) => {
        if (hk.homeState === "sleeping") {
          hk.quip = "Zzz... 5 MORE MINS!";
          return;
        }
        if (hk.homeState === "walking_to_bed") return;
        hk.hopTimer = 0.3;
        hk.choreProgress = Math.min(1, (hk.choreProgress ?? 0) + 0.35);
        const nextChore = HOME_CHORES[(HOME_CHORES.findIndex((c) => c.id === hk.chore) + 1 + i) % HOME_CHORES.length];
        hk.chore = nextChore.id;
        hk.quip = nextChore.label;
        for (let p = 0; p < 5; p++) {
          g.particles.push({
            x: hk.x + rand(-8, 8),
            y: hk.y - 12,
            vx: rand(-35, 35),
            vy: rand(-50, -10),
            color: p % 2 === 0 ? "#ffe066" : "#80ffdb",
            size: 2,
            life: rand(0.35, 0.7),
          });
        }
      });
      for (let p = 0; p < 12; p++) {
        g.particles.push({
          x: k.x,
          y: k.y - 12,
          vx: rand(-55, 55),
          vy: rand(-65, -15),
          color: p % 2 === 0 ? "#ffe066" : "#52b788",
          size: 2,
          life: rand(0.35, 0.75),
        });
      }
      return;
    }

    const grabReachX = k.facingLeft ? k.x - 12 : k.x + 16;
    const grabReachY = k.y + 4;

    // Check if Rainbow Krampus is bonking a Feisty Reindeer!
    if (g.reindeer && !g.reindeer.defeated) {
      const r = g.reindeer;
      const rd = Math.hypot(r.x - grabReachX, r.y - grabReachY);
      if (rd < 42) {
        r.hp -= 1;
        r.hitFlash = 0.28;
        k.hopTimer = 0.2;
        const pushDirX = r.x >= k.x ? 1 : -1;
        const pushDirY = r.y >= k.y ? 0.35 : -0.35;
        r.knockVx = pushDirX * 150;
        r.knockVy = pushDirY * 90;

        for (let p = 0; p < 16; p++) {
          g.particles.push({
            x: r.x,
            y: r.y - 10,
            vx: rand(-75, 75),
            vy: rand(-85, -15),
            color: RAINBOW_COLORS[p % RAINBOW_COLORS.length],
            size: 2,
            life: rand(0.35, 0.8),
          });
        }

        if (r.hp <= 0) {
          r.defeated = true;
          r.quip = "BACK TO SANTA!";
          g.score += 300;
          if (g.score > g.highScore) g.highScore = g.score;
          sfx.reindeerDefeat(mutedRef.current);
          g.popups.push({
            x: r.x,
            y: r.y - 26,
            text: "REINDEER KO! +300!",
            color: "#ffe600",
            life: 1.4,
          });
        } else {
          r.quip = pick(REINDEER_HIT_QUIPS);
          sfx.bonk(mutedRef.current);
          g.popups.push({
            x: r.x,
            y: r.y - 22,
            text: "RAINBOW BONK!",
            color: "#ff66c4",
            life: 0.9,
          });
        }
        return;
      }
    }

    let bestIdx = -1;
    let bestDist = 34;

    for (let i = 0; i < g.kids.length; i++) {
      const kid = g.kids[i];
      const dx = kid.x - grabReachX;
      const dy = kid.y - grabReachY;
      const d = Math.hypot(dx, dy);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx === -1) {
      sfx.grabMiss(mutedRef.current);
      g.popups.push({
        x: grabReachX,
        y: k.y - 16,
        text: "WHOOSH!",
        color: "#bde0fe",
        life: 0.6,
      });
      return;
    }

    const target = g.kids[bestIdx];

    if (target.isNice) {
      sfx.niceKid(mutedRef.current);
      target.patCooldown = 1.5;
      g.popups.push({
        x: target.x,
        y: target.y - 20,
        text: "GOOD KID! PAT PAT!",
        color: "#ffe066",
        life: 1.1,
      });
      for (let p = 0; p < 8; p++) {
        g.particles.push({
          x: target.x,
          y: target.y - 6,
          vx: rand(-35, 35),
          vy: rand(-55, -15),
          color: p % 2 === 0 ? "#ffe066" : "#ff99c8",
          size: 2,
          life: rand(0.4, 0.8),
        });
      }
      return;
    }

    if (k.basket.length >= BASKET_CAPACITY) {
      sfx.grabMiss(mutedRef.current);
      g.popups.push({
        x: k.x,
        y: k.y - 22,
        text: "BASKET FULL! GO TO SLEIGH!",
        color: "#ffca3a",
        life: 1.1,
      });
      return;
    }

    g.kids.splice(bestIdx, 1);
    k.basket.push({ outfit: target.outfit, wiggleOffset: rand(0, Math.PI * 2) });
    k.hopTimer = 0.22;
    g.scoopedTotal += 1;
    g.score += 100;
    if (g.score > g.highScore) g.highScore = g.score;

    sfx.yoink(mutedRef.current);

    g.popups.push({
      x: target.x,
      y: target.y - 18,
      text: k.basket.length >= BASKET_CAPACITY ? "3 KIDS! GOING HOME!" : pick(YOINK_QUIPS),
      color: k.basket.length >= BASKET_CAPACITY ? "#ffe066" : "#ff595e",
      life: 1.05,
    });

    if (k.basket.length >= BASKET_CAPACITY) {
      g.goHomeTimer = 0.85;
    }

    for (let p = 0; p < 14; p++) {
      g.particles.push({
        x: target.x,
        y: target.y - 4,
        vx: rand(-60, 60),
        vy: rand(-75, -15),
        color: RAINBOW_COLORS[p % RAINBOW_COLORS.length],
        size: 2,
        life: rand(0.4, 0.8),
      });
    }
  }

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  // Unlock iOS Safari Web Audio on the very first touch/click anywhere
  useEffect(() => {
    const unlock = () => sfx.unlock();
    window.addEventListener("touchstart", unlock, { passive: true });
    window.addEventListener("pointerdown", unlock, { passive: true });
    window.addEventListener("click", unlock, { passive: true });
    return () => {
      window.removeEventListener("touchstart", unlock);
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("click", unlock);
    };
  }, []);

  useEffect(() => {
    function onKeyDown(e) {
      const code = e.code;
      if (
        [
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
          "Space",
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "Enter",
        ].includes(code)
      ) {
        e.preventDefault();
      }
      keysRef.current.add(code);

      if (code === "Space" || code === "Enter") {
        if (!stateRef.current || stateRef.current.phase !== "playing") {
          startGame();
        } else {
          triggerScoop();
        }
      } else if (code === "KeyF") {
        toggleSleigh();
      }
    }

    function onKeyUp(e) {
      keysRef.current.delete(e.code);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [mode]);

  useEffect(() => {
    if (!stateRef.current) {
      const preview = initGameState("arcade", 0);
      preview.phase = "title";
      stateRef.current = preview;
    }

    let rafId = 0;
    let lastTime = performance.now();
    let hudSyncTimer = 0;

    function update(dt) {
      const g = stateRef.current;
      if (!g) return;
      g.clock += dt;

      for (const s of g.snow) {
        s.y += s.speedY * dt;
        s.x += (s.speedX + Math.sin(g.clock * 1.5 + s.y * 0.05) * 4) * dt;
        if (s.y > GAME_H) {
          s.y = -2;
          s.x = rand(0, GAME_W);
        }
        if (s.x < 0) s.x = GAME_W;
        if (s.x > GAME_W) s.x = 0;
      }

      if (g.phase !== "playing") {
        for (const kid of g.kids) {
          kid.animTimer += dt * 5;
          kid.wanderTimer -= dt;
          if (kid.wanderTimer <= 0) {
            kid.wanderTimer = rand(0.8, 2.2);
            const ang = rand(0, Math.PI * 2);
            kid.vx = Math.cos(ang) * kid.speed * 0.6;
            kid.vy = Math.sin(ang) * kid.speed * 0.4;
          }
          kid.x += kid.vx * dt;
          kid.y += kid.vy * dt;
          if (kid.x < 75) { kid.x = 75; kid.vx = Math.abs(kid.vx); }
          if (kid.x > GAME_W - 14) { kid.x = GAME_W - 14; kid.vx = -Math.abs(kid.vx); }
          if (kid.y < YARD_TOP + 6) { kid.y = YARD_TOP + 6; kid.vy = Math.abs(kid.vy); }
          if (kid.y > YARD_BOTTOM) { kid.y = YARD_BOTTOM; kid.vy = -Math.abs(kid.vy); }
          kid.facingLeft = kid.vx < 0;
        }
        return;
      }

      if (g.mode === "arcade" && g.scene === "village" && !g.flyingHome) {
        g.timeLeft = Math.max(0, g.timeLeft - dt);
        if (g.timeLeft <= 0) {
          g.phase = "gameover";
          sfx.roundOver(mutedRef.current);
          setPhase("gameover");
          setHud({
            score: g.score,
            highScore: g.highScore,
            scoopedTotal: g.scoopedTotal,
            basketCount: g.krampus.basket.length,
            homeCount: g.homeKids.length,
            timeLeft: 0,
          });
          return;
        }
      }

      // Flying sleigh sky-blastoff sequence to Krampus's Home!
      if (g.scene === "village" && g.flyingHome) {
        const fh = g.flyingHome;
        fh.t += dt;
        const progress = Math.min(1, fh.t / fh.duration);
        const ease = progress * progress;
        g.krampus.facingLeft = false;
        g.krampus.x = fh.startX + (GAME_W + 40 - fh.startX) * ease;
        g.krampus.y = fh.startY + (20 - fh.startY) * progress - Math.sin(progress * Math.PI) * 32;

        // Blazing rainbow jetstream during takeoff!
        for (let p = 0; p < 3; p++) {
          g.particles.push({
            x: g.krampus.x - 16 + rand(-6, 6),
            y: g.krampus.y - 6 + rand(-6, 6),
            vx: rand(-90, -35),
            vy: rand(-15, 25),
            color: pick(RAINBOW_COLORS),
            size: 2,
            life: rand(0.3, 0.65),
          });
        }

        for (let i = g.particles.length - 1; i >= 0; i--) {
          const p = g.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.life -= dt;
          if (p.life <= 0) g.particles.splice(i, 1);
        }
        for (let i = g.popups.length - 1; i >= 0; i--) {
          const pop = g.popups[i];
          pop.y -= 18 * dt;
          pop.life -= dt;
          if (pop.life <= 0) g.popups.splice(i, 1);
        }

        if (progress >= 1) {
          enterKrampusHome();
        }
        return;
      }

      // Auto-fly to Krampus's Home shortly after scooping 3 naughty kids!
      if (g.scene === "village" && g.goHomeTimer > 0) {
        g.goHomeTimer -= dt;
        if (g.goHomeTimer <= 0) {
          startFlightHome();
          return;
        }
      }

      const k = g.krampus;
      // Periodic dramatic lightning & thunder in Level 2: Forest Chase!
      if (g.scene === "village" && getLevelConfig(g.level).theme === "forest") {
        g.forestLightning = Math.max(0, (g.forestLightning ?? 0) - dt);
        g.forestLightningTimer = (g.forestLightningTimer ?? 3.5) - dt;
        if (g.forestLightningTimer <= 0) {
          g.forestLightning = 0.36;
          g.forestLightningTimer = rand(4.0, 7.5);
          g.forestBoltX = rand(50, GAME_W - 50);
          sfx.thunder(mutedRef.current);
        }
      } else {
        g.forestLightning = 0;
      }

      // Compute proximity to nearest naughty kid for ominous dynamic village music!
      let kidProximity = 0;
      if (g.scene === "village") {
        let minDist = Infinity;
        for (const kid of g.kids) {
          if (kid.isNice) continue;
          const d = Math.hypot(kid.x - k.x, kid.y - k.y);
          if (d < minDist) minDist = d;
        }
        if (minDist < Infinity) {
          kidProximity = Math.max(0, Math.min(1, 1 - (minDist - 24) / 115));
        }
      }
      bgm.tick(dt, {
        playing: g.phase === "playing",
        muted: mutedRef.current,
        scene: g.scene,
        proximity: kidProximity,
      });

      // Level 4: 1-on-1 Zoomed-In Boxing Match with Santa update loop!
      if (g.scene === "boxing" && g.boxing) {
        const b = g.boxing;
        const keys = keysRef.current;
        b.krampusPunchTimer = Math.max(0, b.krampusPunchTimer - dt);
        b.krampusPunchCooldown = Math.max(0, b.krampusPunchCooldown - dt);
        b.krampusHitFlash = Math.max(0, b.krampusHitFlash - dt);
        b.santaHitFlash = Math.max(0, b.santaHitFlash - dt);
        b.shakeTimer = Math.max(0, b.shakeTimer - dt);

        if (b.result === "win") {
          b.resultTimer -= dt;
          if (b.resultTimer <= 0) {
            g.pendingLevelUp = true;
            returnToVillage();
            return;
          }
        } else if (!b.result) {
          let moveX = 0;
          if (keys.has("ArrowLeft") || keys.has("KeyA")) moveX -= 1;
          if (keys.has("ArrowRight") || keys.has("KeyD")) moveX += 1;
          b.krampusBlocking =
            (keys.has("ArrowDown") || keys.has("KeyS")) && b.krampusPunchTimer <= 0;

          if (moveX !== 0) {
            pointerTargetRef.current = null;
          } else if (pointerTargetRef.current) {
            const pt = pointerTargetRef.current;
            const dx = pt.x - b.krampusX;
            if (Math.abs(dx) > 8) {
              moveX = Math.sign(dx);
            } else {
              pointerTargetRef.current = null;
              if (pt.autoScoop) triggerScoop();
            }
          }

          if (!b.krampusBlocking && moveX !== 0) {
            b.krampusX += moveX * 118 * dt;
          }
          b.krampusX = Math.max(58, Math.min(b.santaX - 66, b.krampusX));

          // Santa Boxing AI: bob & weave, telegraph windup, throw festive haymaker!
          b.santaStateTimer -= dt;
          const gap = b.santaX - b.krampusX;

          if (b.santaState === "idle") {
            if (gap > 86) {
              b.santaX -= 62 * dt;
            } else if (gap < 68) {
              b.santaX += 36 * dt;
            } else {
              b.santaX += Math.sin(g.clock * 4) * 28 * dt;
            }
            b.santaX = Math.max(b.krampusX + 66, Math.min(292, b.santaX));

            if (b.santaStateTimer <= 0 && gap <= 104) {
              b.santaState = "windup";
              b.santaStateTimer = 0.58;
              b.santaQuip = pick(SANTA_QUIPS);
              g.popups.push({
                x: b.santaX,
                y: 84,
                text: "WATCH OUT!",
                color: "#ffe600",
                life: 0.55,
              });
            }
          } else if (b.santaState === "windup") {
            if (b.santaStateTimer <= 0) {
              b.santaState = "punch";
              b.santaStateTimer = 0.28;
              if (b.santaX - b.krampusX <= 98) {
                if (b.krampusBlocking) {
                  b.krampusHp = Math.max(1, b.krampusHp - 3);
                  b.krampusX = Math.max(58, b.krampusX - 10);
                  sfx.punchBlock(mutedRef.current);
                  g.popups.push({
                    x: b.krampusX + 18,
                    y: 96,
                    text: "BLOCKED!",
                    color: "#00d4ff",
                    life: 0.75,
                  });
                } else {
                  b.krampusHp = Math.max(0, b.krampusHp - 16);
                  b.krampusHitFlash = 0.26;
                  b.shakeTimer = 0.2;
                  b.krampusX = Math.max(58, b.krampusX - 24);
                  sfx.punchHit(mutedRef.current);
                  g.popups.push({
                    x: b.krampusX + 12,
                    y: 94,
                    text: "HO-HO-WHAM! -16",
                    color: "#ff3b5c",
                    life: 0.9,
                  });
                  for (let p = 0; p < 12; p++) {
                    g.particles.push({
                      x: b.krampusX + 18,
                      y: 132,
                      vx: rand(-80, 60),
                      vy: rand(-80, 20),
                      color: p % 2 === 0 ? "#ff3b5c" : "#ffffff",
                      size: 3,
                      life: rand(0.3, 0.6),
                    });
                  }
                  if (b.krampusHp <= 0) {
                    b.result = "lose";
                    sfx.krampusBump(mutedRef.current);
                    g.popups.push({
                      x: GAME_W / 2,
                      y: 76,
                      text: "SANTA WINS! PRESS SPACE FOR REMATCH!",
                      color: "#ff595e",
                      life: 3.0,
                    });
                  }
                }
              } else {
                sfx.grabMiss(mutedRef.current);
                g.popups.push({
                  x: b.santaX - 30,
                  y: 110,
                  text: "DODGED!",
                  color: "#38e54d",
                  life: 0.65,
                });
              }
            }
          } else if (b.santaState === "punch") {
            if (b.santaStateTimer <= 0) {
              b.santaState = "stunned";
              b.santaStateTimer = 0.45;
            }
          } else if (b.santaState === "stunned") {
            if (b.santaStateTimer <= 0) {
              b.santaState = "idle";
              b.santaStateTimer = rand(1.1, 1.85);
            }
          }
        }

        for (let i = g.particles.length - 1; i >= 0; i--) {
          const p = g.particles[i];
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vy += 140 * dt;
          p.life -= dt;
          if (p.life <= 0) g.particles.splice(i, 1);
        }
        for (let i = g.popups.length - 1; i >= 0; i--) {
          const pop = g.popups[i];
          pop.y -= 18 * dt;
          pop.life -= dt;
          if (pop.life <= 0) g.popups.splice(i, 1);
        }

        hudSyncTimer += dt;
        if (hudSyncTimer >= 0.1) {
          hudSyncTimer = 0;
          const activeLvl = getLevelConfig(g.level);
          setHud({
            score: g.score,
            highScore: g.highScore,
            scoopedTotal: g.scoopedTotal,
            basketCount: 0,
            homeCount: g.homeKids.length,
            level: g.level,
            levelName: activeLvl.name,
            levelProgress: b.result === "win" ? 1 : 0,
            levelGoal: 1,
            timeLeft: Math.ceil(g.timeLeft),
          });
        }
        return;
      }

      const keys = keysRef.current;
      let mx = 0;
      let my = 0;

      if (keys.has("ArrowLeft") || keys.has("KeyA")) mx -= 1;
      if (keys.has("ArrowRight") || keys.has("KeyD")) mx += 1;
      if (keys.has("ArrowUp") || keys.has("KeyW")) my -= 1;
      if (keys.has("ArrowDown") || keys.has("KeyS")) my += 1;

      if (mx !== 0 || my !== 0) {
        pointerTargetRef.current = null;
      } else if (pointerTargetRef.current) {
        const pt = pointerTargetRef.current;
        const dx = pt.x - k.x;
        const dy = pt.y - k.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          mx = dx / dist;
          my = dy / dist;
        } else {
          pointerTargetRef.current = null;
          if (pt.autoScoop) {
            triggerScoop();
          }
        }
      }

      const len = Math.hypot(mx, my);
      const isForestWolf = g.scene === "village" && getLevelConfig(g.level).theme === "forest";
      if (len > 0.01) {
        const nx = mx / len;
        const ny = my / len;
        const baseSpeed = k.inSleigh ? 162 : isForestWolf ? 104 : k.speed;
        const carrySlowdown = k.inSleigh ? 1 : 1 - k.basket.length * 0.03;
        k.x += nx * baseSpeed * carrySlowdown * dt;
        k.y += ny * baseSpeed * 0.88 * carrySlowdown * dt;
        if (Math.abs(nx) > 0.1) k.facingLeft = nx < 0;
        k.animTimer += dt * (k.inSleigh ? 5 : isForestWolf ? 10 : 8);
        if (!k.inSleigh) {
          k.stompSoundTimer -= dt;
          if (k.stompSoundTimer <= 0) {
            k.stompSoundTimer = isForestWolf ? 0.24 : 0.28;
            sfx.stomp(mutedRef.current);
          }
        }
        // Shimmering rainbow trail (replaced by dark forest snow/shadow puffs when loping as Wolf Krampus!)
        if (Math.random() < (k.inSleigh ? 0.92 : isForestWolf ? 0.45 : 0.55)) {
          g.particles.push({
            x: k.x + (k.inSleigh ? (k.facingLeft ? 18 : -18) : rand(-10, 10)),
            y: k.y - (k.inSleigh ? rand(10, 20) : rand(1, 6)),
            vx: k.inSleigh ? (k.facingLeft ? 35 : -35) + rand(-10, 10) : rand(-14, 14),
            vy: rand(-18, 4),
            color: isForestWolf ? pick(["#3a3245", "#5c5470", "#cde8d5"]) : pick(RAINBOW_COLORS),
            size: k.inSleigh ? 3 : 2,
            life: rand(0.25, 0.55),
          });
        }
      }

      const minY = g.scene === "home" ? 96 : k.inSleigh ? 44 : YARD_TOP;
      if (Math.abs(k.knockVx) > 1 || Math.abs(k.knockVy) > 1) {
        k.x += k.knockVx * dt;
        k.y += k.knockVy * dt;
        k.knockVx *= Math.pow(0.04, dt);
        k.knockVy *= Math.pow(0.04, dt);
      }
      k.x = Math.max(24, Math.min(GAME_W - 22, k.x));
      k.y = Math.max(minY, Math.min(YARD_BOTTOM, k.y));

      // On foot in Forest Chase / Candy Cane Peak, weave around obstacles (Flying Sleigh soars right over them!)
      if (g.scene === "village" && !k.inSleigh && g.obstacles?.length) {
        for (const obs of g.obstacles) {
          const ox = k.x - obs.x;
          const oy = k.y - obs.y;
          const od = Math.hypot(ox, oy);
          const minDist = obs.radius + 7;
          if (od < minDist && od > 0.01) {
            k.x = obs.x + (ox / od) * minDist;
            k.y = obs.y + (oy / od) * minDist;
          }
        }
      }
      k.grabTimer = Math.max(0, k.grabTimer - dt);
      k.grabCooldown = Math.max(0, k.grabCooldown - dt);
      k.hopTimer = Math.max(0, k.hopTimer - dt);
      k.hurtCooldown = Math.max(0, k.hurtCooldown - dt);
      k.sleighCooldown = Math.max(0, k.sleighCooldown - dt);
      g.sleigh.bounceTimer = Math.max(0, g.sleigh.bounceTimer - dt);

      if (g.scene === "home") {
        // Walk out the left cabin door to return to the snowy village
        if (k.x < 42 && k.y > 118 && k.y < 168) {
          returnToVillage();
          return;
        }

        // Update kids actively doing chores -> walking to bed -> sleeping inside Krampus's Home!
        for (const hk of g.homeKids) {
          hk.hopTimer = Math.max(0, hk.hopTimer - dt);

          if (hk.homeState === "sleeping") {
            hk.zzzTimer = (hk.zzzTimer ?? 1) - dt;
            if (hk.zzzTimer <= 0) {
              hk.zzzTimer = rand(1.1, 1.9);
              g.popups.push({
                x: hk.x + rand(-4, 4),
                y: hk.y - 14,
                text: "Zzz",
                color: "#bde0fe",
                life: 0.95,
              });
            }
            continue;
          }

          if (hk.homeState === "walking_to_bed") {
            hk.animTimer += dt * 7;
            const dx = hk.bedTargetX - hk.x;
            const dy = hk.bedTargetY - hk.y;
            const d = Math.hypot(dx, dy);
            if (d < 4) {
              hk.x = hk.bedTargetX;
              hk.y = hk.bedTargetY;
              hk.homeState = "sleeping";
              hk.quip = "Zzz...";
              hk.zzzTimer = 0.4;
              sfx.bedtimeChime(mutedRef.current);
              g.popups.push({
                x: hk.x,
                y: hk.y - 18,
                text: "GOODNIGHT!",
                color: "#bde0fe",
                life: 1.0,
              });
            } else {
              hk.x += (dx / d) * 34 * dt;
              hk.y += (dy / d) * 34 * dt;
              hk.facingLeft = dx < 0;
            }
            continue;
          }

          // Active chore state
          hk.animTimer += dt * 5;
          hk.choreTimer = (hk.choreTimer ?? 0) + dt * 6;
          hk.choreSparkleTimer = (hk.choreSparkleTimer ?? 0.5) - dt;
          hk.choreProgress = Math.min(1, (hk.choreProgress ?? 0) + dt / (hk.choreDuration ?? 7.5));
          hk.wanderTimer -= dt;

          // Finished chore -> assign an open bed (or cozy sleeping bag spot) and head to bed!
          if (hk.choreProgress >= 1) {
            const usedSlots = new Set(
              g.homeKids.filter((other) => other.bedSlot !== null && other.bedSlot !== undefined).map((o) => o.bedSlot),
            );
            let openSlot = null;
            for (let s = 0; s < HOME_BEDS.length; s++) {
              if (!usedSlots.has(s)) {
                openSlot = s;
                break;
              }
            }
            hk.homeState = "walking_to_bed";
            hk.quip = "CHORE DONE! BEDTIME!";
            if (openSlot !== null) {
              hk.bedSlot = openSlot;
              hk.bedTargetX = HOME_BEDS[openSlot].x + 14;
              hk.bedTargetY = HOME_BEDS[openSlot].y + 15;
            } else {
              // Cozy sleeping bag spot on the rug when all 4 beds are full
              const extraIdx = g.homeKids.filter((o) => o.bedSlot === -1).length;
              hk.bedSlot = -1;
              hk.bedTargetX = 112 + (extraIdx % 6) * 28;
              hk.bedTargetY = 172 + Math.floor(extraIdx / 6) * 14;
            }
            for (let p = 0; p < 8; p++) {
              g.particles.push({
                x: hk.x,
                y: hk.y - 10,
                vx: rand(-35, 35),
                vy: rand(-55, -15),
                color: p % 2 === 0 ? "#ffe600" : "#80ffdb",
                size: 2,
                life: rand(0.4, 0.75),
              });
            }
            continue;
          }

          if (hk.chore === "broccoli") {
            // Stay near the broccoli snack table while munching!
            if (hk.x < 248) hk.vx = 18;
            else if (hk.wanderTimer <= 0) {
              hk.wanderTimer = rand(1.0, 2.0);
              hk.vx = rand(-8, 8);
              hk.vy = rand(-6, 6);
            }
          } else if (hk.wanderTimer <= 0) {
            hk.wanderTimer = rand(1.0, 2.2);
            const ang = rand(0, Math.PI * 2);
            hk.vx = Math.cos(ang) * 16;
            hk.vy = Math.sin(ang) * 10;
          }

          hk.x += hk.vx * dt;
          hk.y += hk.vy * dt;
          if (hk.x < 92) { hk.x = 92; hk.vx = Math.abs(hk.vx); }
          if (hk.x > 292) { hk.x = 292; hk.vx = -Math.abs(hk.vx); }
          if (hk.y < 120) { hk.y = 120; hk.vy = Math.abs(hk.vy); }
          if (hk.y > YARD_BOTTOM - 4) { hk.y = YARD_BOTTOM - 4; hk.vy = -Math.abs(hk.vy); }
          if (Math.abs(hk.vx) > 1) hk.facingLeft = hk.vx < 0;

          // Emit clear chore-specific visual particles!
          if (hk.choreSparkleTimer <= 0) {
            hk.choreSparkleTimer = rand(0.45, 0.9);
            const propX = hk.x + (hk.facingLeft ? -11 : 11);
            if (hk.chore === "sweep") {
              // Dust puff + golden clean sparkle on floor
              g.particles.push({
                x: propX,
                y: hk.y - 2,
                vx: rand(-18, 18),
                vy: rand(-26, -8),
                color: Math.random() < 0.5 ? "#e9d8a6" : "#ffe600",
                size: 2,
                life: rand(0.35, 0.65),
              });
            } else if (hk.chore === "brush") {
              // Minty toothpaste foam bubbles near mouth!
              g.particles.push({
                x: hk.x + (hk.facingLeft ? -6 : 6),
                y: hk.y - 14,
                vx: rand(-14, 14),
                vy: rand(-34, -14),
                color: Math.random() < 0.5 ? "#80ffdb" : "#ffffff",
                size: 2,
                life: rand(0.4, 0.75),
              });
            } else if (hk.chore === "broccoli") {
              // Green broccoli crunch crumbs!
              g.particles.push({
                x: hk.x + (hk.facingLeft ? -5 : 5),
                y: hk.y - 14,
                vx: rand(-22, 22),
                vy: rand(-28, -6),
                color: Math.random() < 0.5 ? "#52b788" : "#95d5b2",
                size: 2,
                life: rand(0.3, 0.55),
              });
            } else if (hk.chore === "mop") {
              // Soapy blue/white floor bubbles + sparkles!
              g.particles.push({
                x: propX,
                y: hk.y - 2,
                vx: rand(-16, 16),
                vy: rand(-30, -10),
                color: Math.random() < 0.5 ? "#90e0ef" : "#ffffff",
                size: 2,
                life: rand(0.4, 0.75),
              });
            }
          }
        }
      } else {
        // Walking onto the Sleigh Pad hops Krampus into the Flying Sleigh (disabled in Forest Chase!)
        if (!isForestWolf) {
          const sleighDist = Math.hypot(k.x - (g.sleigh.x + 28), k.y - (g.sleigh.y + 14));
          if (sleighDist < 36 && k.sleighCooldown <= 0) {
            if (!k.inSleigh) {
              toggleSleigh();
            } else if (k.basket.length > 0) {
              startFlightHome();
              return;
            }
          }
        }

        // Feisty Guard Reindeer spawning & battle AI
        if (!g.reindeer) {
          g.reindeerSpawnTimer -= dt;
          if (g.reindeerSpawnTimer <= 0) {
            const curLvl = getLevelConfig(g.level);
            g.reindeer = {
              x: GAME_W + 18,
              y: rand(YARD_TOP + 18, YARD_BOTTOM - 14),
              hp: 3,
              maxHp: 3,
              speed: curLvl.reindeerSpeed,
              facingLeft: true,
              animTimer: 0,
              hitFlash: 0,
              knockVx: 0,
              knockVy: 0,
              defeated: false,
              quip: pick(REINDEER_QUIPS),
            };
            sfx.reindeerAppear(mutedRef.current);
            g.popups.push({
              x: GAME_W - 88,
              y: 86,
              text: "REINDEER ATTACK!",
              color: "#ff3b5c",
              life: 1.5,
            });
          }
        } else {
          const r = g.reindeer;
          r.animTimer += dt * 9;
          r.hitFlash = Math.max(0, r.hitFlash - dt);

          if (r.defeated) {
            // Defeated reindeer launches comically back to Santa!
            r.x += 120 * dt;
            r.y -= 170 * dt;
            if (Math.random() < 0.7) {
              g.particles.push({
                x: r.x,
                y: r.y,
                vx: rand(-30, 30),
                vy: rand(10, 40),
                color: pick(RAINBOW_COLORS),
                size: 2,
                life: 0.4,
              });
            }
            if (r.y < -30) {
              g.reindeer = null;
              g.reindeerSpawnTimer = rand(13, 18);
            }
          } else {
            const dx = k.x - r.x;
            const dy = k.y - r.y;
            const dist = Math.hypot(dx, dy);

            if (Math.abs(r.knockVx) > 2 || Math.abs(r.knockVy) > 2) {
              r.x += r.knockVx * dt;
              r.y += r.knockVy * dt;
              r.knockVx *= Math.pow(0.02, dt);
              r.knockVy *= Math.pow(0.02, dt);
            } else if (dist > 4) {
              r.x += (dx / dist) * r.speed * dt;
              r.y += (dy / dist) * r.speed * 0.85 * dt;
              r.facingLeft = dx < 0;
            }

            r.x = Math.max(52, Math.min(GAME_W - 14, r.x));
            r.y = Math.max(YARD_TOP + 8, Math.min(YARD_BOTTOM, r.y));

            // If Reindeer bumps into Krampus, playful knockback & 1 kid might pop free!
            if (dist < 22 && k.hurtCooldown <= 0 && r.hitFlash <= 0) {
              k.hurtCooldown = 1.4;
              const bx = dist > 0.1 ? dx / dist : -1;
              const by = dist > 0.1 ? dy / dist : 0;
              k.knockVx = bx * 140;
              k.knockVy = by * 90;
              k.hopTimer = 0.2;
              sfx.krampusBump(mutedRef.current);

              if (k.basket.length > 0 && g.goHomeTimer <= 0) {
                const freed = k.basket.pop();
                g.kids.push({
                  id: g.nextKidId++,
                  x: Math.max(72, Math.min(GAME_W - 20, k.x + rand(-24, 24))),
                  y: Math.max(YARD_TOP + 10, Math.min(YARD_BOTTOM, k.y + rand(-16, 16))),
                  vx: rand(-45, 45),
                  vy: rand(-25, 25),
                  speed: rand(36, 50),
                  facingLeft: Math.random() < 0.5,
                  isNice: false,
                  outfit: freed.outfit,
                  quip: "I'M FREE!",
                  panicTimer: 1.4,
                  wanderTimer: 1.0,
                  animTimer: 0,
                  patCooldown: 0,
                });
                g.popups.push({
                  x: k.x,
                  y: k.y - 24,
                  text: "BONKED! KID ESCAPED!",
                  color: "#ffca3a",
                  life: 1.15,
                });
              } else {
                g.popups.push({
                  x: k.x,
                  y: k.y - 24,
                  text: "BONKED BY REINDEER!",
                  color: "#ff595e",
                  life: 1.0,
                });
              }
            }
          }
        }

        g.spawnTimer -= dt;
        const naughtyCount = g.kids.filter((kid) => !kid.isNice).length;
        if (g.spawnTimer <= 0 && g.kids.length < 9) {
          g.spawnTimer = naughtyCount < 4 ? 0.7 : 1.7;
          const spawnNice = g.kids.filter((kid) => kid.isNice).length < 2 && Math.random() < 0.22;
          const newKid = spawnKid(g.nextKidId++, spawnNice, true);
          newKid.speed *= getLevelConfig(g.level).kidSpeedMult;
          g.kids.push(newKid);
        }

        for (const kid of g.kids) {
          kid.animTimer += dt * 7;
          kid.panicTimer = Math.max(0, kid.panicTimer - dt);
          kid.patCooldown = Math.max(0, kid.patCooldown - dt);
          kid.wanderTimer -= dt;

          const dx = kid.x - k.x;
          const dy = kid.y - k.y;
          const dist = Math.hypot(dx, dy);

          if (!kid.isNice && dist < 68) {
            if (kid.panicTimer <= 0) {
              kid.panicTimer = 1.2;
              if (Math.random() < 0.45) {
                g.popups.push({
                  x: kid.x,
                  y: kid.y - 16,
                  text: pick(PANIC_QUIPS),
                  color: "#ffffff",
                  life: 0.65,
                });
              }
            }
            const fleeX = dist > 0.1 ? dx / dist : 1;
            const fleeY = dist > 0.1 ? dy / dist : 0;
            const zig = Math.sin(g.clock * 9 + kid.id) * 0.45;
            kid.vx = (fleeX - fleeY * zig) * kid.speed * 1.28;
            kid.vy = (fleeY + fleeX * zig) * kid.speed * 1.1;
          } else if (kid.wanderTimer <= 0) {
            kid.wanderTimer = rand(0.8, 2.2);
            const ang = rand(0, Math.PI * 2);
            kid.vx = Math.cos(ang) * kid.speed * 0.65;
            kid.vy = Math.sin(ang) * kid.speed * 0.5;
          }

          kid.x += kid.vx * dt;
          kid.y += kid.vy * dt;

          if (kid.x < 68) {
            kid.x = 68;
            kid.vx = Math.abs(kid.vx) + 12;
          }
          if (kid.x > GAME_W - 14) {
            kid.x = GAME_W - 14;
            kid.vx = -Math.abs(kid.vx) - 12;
          }
          if (kid.y < YARD_TOP + 6) {
            kid.y = YARD_TOP + 6;
            kid.vy = Math.abs(kid.vy) + 8;
          }
          if (kid.y > YARD_BOTTOM) {
            kid.y = YARD_BOTTOM;
            kid.vy = -Math.abs(kid.vy) - 8;
          }

          if (Math.abs(kid.vx) > 2) {
            kid.facingLeft = kid.vx < 0;
          }
        }
      }

      for (let i = g.particles.length - 1; i >= 0; i--) {
        const p = g.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 120 * dt;
        p.life -= dt;
        if (p.life <= 0) g.particles.splice(i, 1);
      }

      for (let i = g.popups.length - 1; i >= 0; i--) {
        const pop = g.popups[i];
        pop.y -= 18 * dt;
        pop.life -= dt;
        if (pop.life <= 0) g.popups.splice(i, 1);
      }

      hudSyncTimer += dt;
      if (hudSyncTimer >= 0.1) {
        hudSyncTimer = 0;
        const activeLvl = getLevelConfig(g.level);
        setHud({
          score: g.score,
          highScore: g.highScore,
          scoopedTotal: g.scoopedTotal,
          basketCount: k.basket.length,
          homeCount: g.homeKids.length,
          level: g.level,
          levelName: activeLvl.name,
          levelProgress: Math.min(g.levelKidsDelivered, activeLvl.goalKids),
          levelGoal: activeLvl.goalKids,
          timeLeft: Math.ceil(g.timeLeft),
        });
      }
    }

    function drawCaption(ctx, text, x, y, { bg, color, border }) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = 'bold 12px "Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      const padX = 7;
      const boxH = 18;
      const textW = ctx.measureText(text).width;
      const boxW = Math.ceil(textW + padX * 2);

      // Keep captions cleanly inside the viewport edges
      const cx = Math.max(
        boxW / 2 + 4,
        Math.min(GAME_W * RENDER_SCALE - boxW / 2 - 4, Math.round(x * RENDER_SCALE)),
      );
      const cy = Math.max(boxH / 2 + 4, Math.round(y * RENDER_SCALE));
      const bx = Math.round(cx - boxW / 2);
      const by = Math.round(cy - boxH / 2);

      ctx.fillStyle = bg;
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = border;
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.fillStyle = color;
      ctx.fillText(text, cx, cy + 0.5);
      ctx.restore();
    }

    function drawPopupText(ctx, text, x, y, color) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.font = 'bold 12px "Press Start 2P", Consolas, monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const px = Math.round(x * RENDER_SCALE);
      const py = Math.round(y * RENDER_SCALE);
      ctx.fillStyle = "#121629";
      ctx.fillText(text, px + 2, py + 2);
      ctx.fillStyle = color;
      ctx.fillText(text, px, py);
      ctx.restore();
    }

    function drawKrampusHome(ctx, g) {
      // Occasional eerie lightning flash outside the dungeon window
      const lightningFlash = Math.sin(g.clock * 1.1) > 0.985 || Math.sin(g.clock * 0.73 + 2.1) > 0.99;

      // Dark stone dungeon walls
      ctx.fillStyle = "#161321";
      ctx.fillRect(0, 0, GAME_W, 84);
      ctx.fillStyle = "#221d33";
      for (let row = 0; row < 7; row++) {
        const y = 4 + row * 11;
        const offset = (row % 2) * 12;
        for (let x = -12 + offset; x < GAME_W; x += 24) {
          ctx.fillRect(x, y, 21, 9);
        }
      }
      // Creepy stone trim & hanging iron chains
      ctx.fillStyle = "#0e0b16";
      ctx.fillRect(0, 82, GAME_W, 4);
      ctx.fillStyle = "#4a4e69";
      for (const cx of [14, 106, 254, 344]) {
        for (let cy = 4; cy < 48; cy += 6) {
          ctx.fillRect(cx, cy, 2, 4);
        }
      }

      // Cold cracked cobblestone dungeon floor
      ctx.fillStyle = "#242038";
      ctx.fillRect(0, 86, GAME_W, GAME_H - 86);
      ctx.fillStyle = "#1b172b";
      for (let y = 96; y < GAME_H; y += 16) {
        ctx.fillRect(0, y, GAME_W, 2);
        for (let x = ((y / 16) % 2) * 14; x < GAME_W; x += 28) {
          ctx.fillRect(x, y - 14, 2, 14);
        }
      }

      // Tattered spooky crimson & violet lair rug
      ctx.fillStyle = "#310a2a";
      ctx.fillRect(92, 118, 198, 72);
      ctx.strokeStyle = "#7b2cbf";
      ctx.lineWidth = 2;
      ctx.strokeRect(96, 122, 190, 64);

      // Corner cobwebs!
      ctx.strokeStyle = "rgba(226, 232, 240, 0.35)";
      ctx.lineWidth = 1;
      for (const [wx, dir] of [[0, 1], [GAME_W, -1]]) {
        ctx.beginPath();
        ctx.moveTo(wx, 0); ctx.lineTo(wx + dir * 28, 22);
        ctx.moveTo(wx, 0); ctx.lineTo(wx + dir * 18, 30);
        ctx.moveTo(wx, 12); ctx.lineTo(wx + dir * 24, 10);
        ctx.moveTo(wx + dir * 12, 0); ctx.lineTo(wx + dir * 10, 24);
        ctx.stroke();
      }

      // Dangling pixel spiders bobbing on silk threads
      for (const [sx, phase] of [[22, 0], [334, 2.2]]) {
        const dropY = 14 + Math.round(Math.sin(g.clock * 1.6 + phase) * 8);
        ctx.fillStyle = "rgba(226, 232, 240, 0.45)";
        ctx.fillRect(sx + 5, 0, 1, dropY + 2);
        drawSprite(ctx, SPIDER_SPRITE, SPIDER_PALETTE, sx, dropY, 1.5);
      }

      // Barred dungeon window with moon & occasional lightning flash!
      ctx.fillStyle = lightningFlash ? "#d8f3ff" : "#0b0d1a";
      ctx.fillRect(24, 18, 44, 34);
      if (!lightningFlash) {
        ctx.fillStyle = "#e9d884";
        ctx.fillRect(52, 23, 8, 8);
      }
      ctx.strokeStyle = "#4a4e69";
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 18, 44, 34);
      // Iron prison bars across window
      ctx.fillStyle = "#343a40";
      for (let bx = 34; bx < 66; bx += 10) {
        ctx.fillRect(bx, 18, 2, 34);
      }

      // Blinking glowing red eyes peeking out from shadowed wall crevices!
      const eyesOpen = Math.sin(g.clock * 1.4) > -0.75;
      if (eyesOpen) {
        ctx.fillStyle = "#ff1e42";
        ctx.fillRect(82, 26, 3, 2);
        ctx.fillRect(88, 26, 3, 2);
        ctx.fillStyle = "#9ef01a";
        ctx.fillRect(272, 62, 3, 2);
        ctx.fillRect(278, 62, 3, 2);
      }

      // Flickering eerie green-flame wall torches!
      const torchSprite = Math.floor(g.clock * 9) % 2 === 0 ? TORCH_1 : TORCH_2;
      drawSprite(ctx, torchSprite, TORCH_PALETTE, 118, 40, 2);
      drawSprite(ctx, torchSprite, TORCH_PALETTE, 230, 40, 2);
      ctx.fillStyle = "rgba(56, 229, 77, 0.12)";
      ctx.fillRect(110, 34, 24, 24);
      ctx.fillRect(222, 34, 24, 24);

      // Spooky Wall Banner: KRAMPUS'S LAIR flanked by pixel skulls
      ctx.fillStyle = "#370617";
      ctx.fillRect(108, 8, 144, 18);
      ctx.strokeStyle = "#ff3b5c";
      ctx.lineWidth = 1;
      ctx.strokeRect(108.5, 8.5, 143, 17);
      drawSprite(ctx, SKULL_SPRITE, SKULL_PALETTE, 113, 12, 1.3);
      drawSprite(ctx, SKULL_SPRITE, SKULL_PALETTE, 237, 12, 1.3);
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      ctx.fillStyle = "#ffccd5";
      ctx.fillText("KRAMPUS'S LAIR", 180, 20);

      // Crackling gothic fireplace in center with eerie flickering glow
      const fireSprite = Math.floor(g.clock * 7) % 2 === 0 ? FIREPLACE_1 : FIREPLACE_2;
      drawSprite(ctx, fireSprite, FIREPLACE_PALETTE, 146, 36, 2.2);

      // Eerie flickering firelight on the cobblestones
      ctx.fillStyle =
        Math.floor(g.clock * 7) % 2 === 0
          ? "rgba(255, 70, 50, 0.18)"
          : "rgba(180, 30, 60, 0.12)";
      ctx.fillRect(140, 86, 72, 28);

      // Hanging stockings stuffed with coal along the mantle!
      drawSprite(ctx, STOCKING_SPRITE, STOCKING_PALETTE, 149, 44, 1.5);
      drawSprite(ctx, STOCKING_SPRITE, STOCKING_PALETTE, 166, 44, 1.5);
      drawSprite(ctx, STOCKING_SPRITE, STOCKING_PALETTE, 183, 44, 1.5);

      // High out-of-reach Cookie Jar shelf on the right
      ctx.fillStyle = "#4a4e69";
      ctx.fillRect(268, 34, 56, 4);
      ctx.fillStyle = "#caf0f8";
      ctx.fillRect(284, 18, 16, 16);
      ctx.fillStyle = "#9d0208";
      ctx.fillRect(286, 15, 12, 4);
      ctx.fillStyle = "#c97a3a";
      ctx.fillRect(287, 25, 4, 4);
      ctx.fillRect(293, 27, 4, 4);
      ctx.font = '4px "Press Start 2P", monospace';
      ctx.fillStyle = "#ffccd5";
      ctx.fillText("COOKIES", 296, 45);

      // Krampus's horned throne armchair
      drawSprite(ctx, CHAIR_SPRITE, CHAIR_PALETTE, 294, 72, 2.2);

      // Bubbling neon-green cauldron next to the broccoli table!
      drawSprite(ctx, CAULDRON_SPRITE, CAULDRON_PALETTE, 306, 102, 2);
      const bubbleY = Math.round((g.clock * 14) % 10);
      ctx.fillStyle = "#9ef01a";
      ctx.fillRect(314, 101 - bubbleY, 2, 2);
      ctx.fillRect(321, 98 - ((bubbleY + 5) % 10), 2, 2);

      // Broccoli Snack Table on the right
      ctx.fillStyle = "#3d2c2e";
      ctx.fillRect(296, 134, 46, 22);
      ctx.fillStyle = "#2b2129";
      ctx.fillRect(298, 156, 6, 10);
      ctx.fillRect(334, 156, 6, 10);
      drawSprite(ctx, BROCCOLI_SPRITE, BROCCOLI_PALETTE, 304, 128, 2);
      drawSprite(ctx, BROCCOLI_SPRITE, BROCCOLI_PALETTE, 320, 130, 2);
      ctx.font = '4px "Press Start 2P", monospace';
      ctx.fillStyle = "#9ef01a";
      ctx.fillText("BROCCOLI", 319, 124);

      // Heavy iron-bound Dungeon Exit Door on the left wall
      ctx.fillStyle = "#3b2316";
      ctx.fillRect(4, 114, 24, 48);
      ctx.fillStyle = "#2b2d42";
      ctx.fillRect(4, 126, 24, 3);
      ctx.fillRect(4, 146, 24, 3);
      ctx.strokeStyle = "#ff3b5c";
      ctx.lineWidth = 2;
      ctx.strokeRect(4, 114, 24, 48);
      ctx.fillStyle = "#f4d35e";
      ctx.fillRect(21, 138, 3, 3);
      ctx.font = '5px "Press Start 2P", monospace';
      ctx.fillStyle = "#ffccd5";
      ctx.fillText("EXIT", 16, 110);

      // Fluttering pixel bats flying near the rafters!
      const batSprite = Math.floor(g.clock * 10) % 2 === 0 ? BAT_1 : BAT_2;
      const bat1X = Math.round((g.clock * 28) % (GAME_W + 30)) - 15;
      const bat1Y = 26 + Math.round(Math.sin(g.clock * 4) * 5);
      drawSprite(ctx, batSprite, BAT_PALETTE, bat1X, bat1Y, 1.5);
      const bat2X = GAME_W - Math.round((g.clock * 20 + 140) % (GAME_W + 30)) + 15;
      const bat2Y = 14 + Math.round(Math.cos(g.clock * 3.5) * 4);
      drawSprite(ctx, batSprite, BAT_PALETTE, bat2X, bat2Y, 1.4, true);

      // Subtle lightning illumination wash across the dungeon
      if (lightningFlash) {
        ctx.fillStyle = "rgba(216, 243, 255, 0.14)";
        ctx.fillRect(0, 0, GAME_W, GAME_H);
      }

      // Cozy pixel beds along the back wall for kids after they finish chores!
      for (const bed of HOME_BEDS) {
        drawSprite(ctx, BED_SPRITE, BED_PALETTES[bed.paletteIdx], bed.x, bed.y, 2);
      }

      // Depth-sorted kids inside Krampus's Home + Krampus
      const renderables = [];

      for (const hk of g.homeKids) {
        renderables.push({
          y: hk.homeState === "sleeping" && hk.bedSlot >= 0 ? hk.y - 2 : hk.y,
          draw: () => {
            if (hk.homeState === "sleeping") {
              const breath = Math.sin(g.clock * 2.5 + hk.id) > 0 ? 0 : 1;
              const sleepPalette = { ...hk.outfit, "-": "#121629", o: "#e5989b" };

              if (hk.bedSlot === -1) {
                // Cozy sleeping bag on the rug
                ctx.fillStyle = hk.outfit.C;
                ctx.fillRect(Math.round(hk.x - 10), Math.round(hk.y - 4), 20, 10);
                ctx.fillStyle = "#ffffff";
                ctx.fillRect(Math.round(hk.x - 8), Math.round(hk.y - 6), 16, 4);
              }

              // Cute sleepy kid head tucked onto the pillow!
              drawSprite(
                ctx,
                SLEEPING_KID_HEAD,
                sleepPalette,
                Math.round(hk.x - 8),
                Math.round(hk.y - 13 + breath * 0.5),
                2,
              );

              // Blanket tucked over chin for bed sleepers
              if (hk.bedSlot >= 0) {
                const pal = BED_PALETTES[HOME_BEDS[hk.bedSlot].paletteIdx];
                ctx.fillStyle = pal.B;
                ctx.fillRect(HOME_BEDS[hk.bedSlot].x + 2, HOME_BEDS[hk.bedSlot].y + 9 + breath, 24, 11 - breath);
                ctx.fillStyle = pal.b;
                ctx.fillRect(HOME_BEDS[hk.bedSlot].x + 4, HOME_BEDS[hk.bedSlot].y + 11 + breath, 20, 2);
              }
              return;
            }

            const hopY = hk.hopTimer > 0 ? Math.sin((hk.hopTimer / 0.3) * Math.PI) * 8 : 0;
            const frame = Math.floor(hk.animTimer) % 2 === 0 ? KID_WALK_1 : KID_WALK_2;
            const drawX = Math.round(hk.x - 10);
            const drawY = Math.round(hk.y - 22 - hopY);

            ctx.fillStyle = "rgba(18, 10, 8, 0.32)";
            ctx.fillRect(Math.round(hk.x - 6), Math.round(hk.y - 1), 12, 3);

            drawSprite(ctx, frame, hk.outfit, drawX, drawY, 2, hk.facingLeft);

            // Clear, animated chore prop in each kid's hands (only while doing chore)!
            if (hk.homeState === "chore") {
              const swing = Math.round(Math.sin(hk.choreTimer ?? g.clock * 6) * 3);
              const propSide = hk.facingLeft ? -1 : 1;
              if (hk.chore === "sweep") {
                drawSprite(
                  ctx,
                  BROOM_SPRITE,
                  BROOM_PALETTE,
                  Math.round(hk.x + propSide * 8 + swing - 5),
                  Math.round(hk.y - 16),
                  1.7,
                  hk.facingLeft,
                );
              } else if (hk.chore === "brush") {
                drawSprite(
                  ctx,
                  TOOTHBRUSH_SPRITE,
                  TOOTHBRUSH_PALETTE,
                  Math.round(hk.x + propSide * 5 + swing - 6),
                  Math.round(hk.y - 15),
                  1.5,
                  hk.facingLeft,
                );
              } else if (hk.chore === "broccoli") {
                const chompY = Math.round(Math.abs(Math.sin(hk.choreTimer ?? g.clock * 6)) * 4);
                drawSprite(
                  ctx,
                  BROCCOLI_SPRITE,
                  BROCCOLI_PALETTE,
                  Math.round(hk.x + propSide * 7 - 5),
                  Math.round(hk.y - 15 - chompY),
                  1.6,
                );
              } else if (hk.chore === "mop") {
                drawSprite(
                  ctx,
                  MOP_SPRITE,
                  MOP_PALETTE,
                  Math.round(hk.x + propSide * 8 + swing - 5),
                  Math.round(hk.y - 15),
                  1.7,
                  hk.facingLeft,
                );
              }

              // Mini green chore progress bar above the kid's head!
              const barW = 22;
              const barX = Math.round(hk.x - barW / 2);
              const barY = drawY - 3;
              ctx.fillStyle = "#121629";
              ctx.fillRect(barX - 1, barY - 1, barW + 2, 4);
              ctx.fillStyle = "#38e54d";
              ctx.fillRect(barX, barY, Math.round(barW * (hk.choreProgress ?? 0)), 2);
            }

            drawCaption(ctx, hk.quip, hk.x, drawY - 10, {
              bg: hk.homeState === "walking_to_bed" ? "rgba(45, 106, 79, 0.94)" : "rgba(18, 22, 41, 0.92)",
              color: "#fff3b0",
              border: hk.homeState === "walking_to_bed" ? "#80ffdb" : "#f4d35e",
            });
          },
        });
      }

      const k = g.krampus;
      renderables.push({
        y: k.y,
        draw: () => {
          const hopOffset = k.hopTimer > 0 ? Math.sin((k.hopTimer / 0.22) * Math.PI) * 7 : 0;
          const sprite =
            k.grabTimer > 0
              ? KRAMPUS_GRAB
              : Math.floor(k.animTimer) % 2 === 0
                ? KRAMPUS_WALK_1
                : KRAMPUS_WALK_2;
          const drawX = Math.round(k.x - 18);
          const drawY = Math.round(k.y - 32 - hopOffset);

          ctx.fillStyle = "rgba(18, 10, 8, 0.35)";
          ctx.fillRect(Math.round(k.x - 11), Math.round(k.y - 1), 22, 4);
          drawRainbowKrampus(ctx, sprite, drawX, drawY, 2, k.facingLeft, g.clock);
        },
      });

      renderables.sort((a, b) => a.y - b.y);
      for (const r of renderables) r.draw();

      for (const p of g.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      for (const pop of g.popups) {
        drawPopupText(ctx, pop.text, pop.x, pop.y, pop.color);
      }
    }

    function drawBoxing(ctx, g) {
      const b = g.boxing;
      if (!b) return;

      // Punch impact camera shake!
      const shakeX = b.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
      const shakeY = b.shakeTimer > 0 ? Math.round((Math.random() - 0.5) * 6) : 0;
      ctx.save();
      ctx.translate(shakeX, shakeY);

      // 1. North Pole Boxing Arena Backdrop
      ctx.fillStyle = "#0e1024";
      ctx.fillRect(-10, -10, GAME_W + 20, GAME_H + 20);

      // Sweeping golden arena spotlights
      ctx.fillStyle = "rgba(255, 230, 0, 0.08)";
      const sway1 = Math.sin(g.clock * 1.4) * 26;
      const sway2 = Math.cos(g.clock * 1.2) * 26;
      ctx.beginPath();
      ctx.moveTo(80, 0);
      ctx.lineTo(130 + sway1, 160);
      ctx.lineTo(40 + sway1, 160);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(280, 0);
      ctx.lineTo(320 + sway2, 160);
      ctx.lineTo(230 + sway2, 160);
      ctx.closePath();
      ctx.fill();

      // Cheering bouncing crowd silhouettes in the arena stands
      for (const fan of b.crowdSeed) {
        const bounce = Math.round(Math.abs(Math.sin(g.clock * 6 + fan.phase)) * 4);
        ctx.fillStyle = "#1b2140";
        ctx.fillRect(fan.x - 6, 84 - bounce, 12, 22);
        ctx.fillStyle = fan.color;
        ctx.fillRect(fan.x - 4, 76 - bounce, 8, 8);
      }

      // 2. Zoomed-In Boxing Ring Floor & Canvas Mat
      ctx.fillStyle = "#1e3a8a";
      ctx.fillRect(0, 148, GAME_W, GAME_H - 148);
      ctx.fillStyle = "#dbeafe";
      ctx.fillRect(10, 152, GAME_W - 20, GAME_H - 160);
      ctx.strokeStyle = "#d90429";
      ctx.lineWidth = 3;
      ctx.strokeRect(10, 152, GAME_W - 20, GAME_H - 160);

      // Corner ring posts
      ctx.fillStyle = "#d90429";
      ctx.fillRect(4, 92, 12, 76);
      ctx.fillStyle = "#2a9d8f";
      ctx.fillRect(GAME_W - 16, 92, 12, 76);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(4, 90, 12, 5);
      ctx.fillRect(GAME_W - 16, 90, 12, 5);

      // Ring ropes behind fighters (candy-striped red/white/gold!)
      ctx.fillStyle = "#ff1e42";
      ctx.fillRect(14, 102, GAME_W - 28, 3);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(14, 118, GAME_W - 28, 3);
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(14, 134, GAME_W - 28, 3);

      // 3. HUGE ZOOMED-IN BOXERS (Scale = 4!)
      const bobK = Math.round(Math.sin(g.clock * 7) * 2);
      const bobS = Math.round(Math.cos(g.clock * 6.5) * 2);
      const boxerScale = 4;

      // Ground shadows
      ctx.fillStyle = "rgba(18, 22, 41, 0.25)";
      ctx.fillRect(Math.round(b.krampusX - 30), 188, 60, 8);
      ctx.fillRect(Math.round(b.santaX - 30), 188, 60, 8);

      // Rainbow Boxer Krampus on the left
      const kSprite =
        b.krampusPunchTimer > 0
          ? BOXER_KRAMPUS_PUNCH
          : b.krampusBlocking
            ? BOXER_KRAMPUS_BLOCK
            : BOXER_KRAMPUS_IDLE;
      const kDrawX = Math.round(b.krampusX - 44 + (b.krampusPunchTimer > 0 ? 10 : 0));
      const kDrawY = Math.round(122 + bobK);
      drawRainbowBoxerKrampus(ctx, kSprite, kDrawX, kDrawY, boxerScale, g.clock, b.krampusHitFlash > 0);

      // Jolly Boxer Santa on the right
      const sSprite =
        b.santaState === "ko"
          ? SANTA_BOXER_KO
          : b.santaState === "punch"
            ? SANTA_BOXER_PUNCH
            : b.santaState === "windup"
              ? SANTA_BOXER_WINDUP
              : SANTA_BOXER_IDLE;
      const sPalette = b.santaHitFlash > 0 ? SANTA_HIT_PALETTE : SANTA_PALETTE;
      const sDrawX = Math.round(b.santaX - 44 + (b.santaState === "punch" ? -12 : 0));
      const sDrawY = Math.round(122 + (b.santaState === "ko" ? 8 : bobS));
      drawSprite(ctx, sSprite, sPalette, sDrawX, sDrawY, boxerScale);

      // Dizzy orbiting stars above knocked-out Santa!
      if (b.santaState === "ko") {
        for (let i = 0; i < 3; i++) {
          const ang = g.clock * 6 + i * ((Math.PI * 2) / 3);
          const sx = Math.round(b.santaX + Math.cos(ang) * 22);
          const sy = Math.round(sDrawY - 2 + Math.sin(ang) * 6);
          ctx.fillStyle = "#ffe600";
          ctx.fillRect(sx, sy, 4, 4);
        }
      } else if (b.santaState === "windup") {
        drawCaption(ctx, b.santaQuip, b.santaX, sDrawY - 6, {
          bg: "rgba(217, 4, 41, 0.95)",
          color: "#ffe600",
          border: "#ffffff",
        });
      }

      // 4. Big Retro Arcade Health Bars at top of screen!
      // Krampus HP Bar (Left)
      ctx.fillStyle = "#121629";
      ctx.fillRect(14, 16, 134, 16);
      ctx.strokeStyle = "#c77dff";
      ctx.lineWidth = 2;
      ctx.strokeRect(14, 16, 134, 16);
      const kPct = Math.max(0, b.krampusHp / b.krampusMaxHp);
      ctx.fillStyle = kPct > 0.3 ? "#38e54d" : "#ff3b5c";
      ctx.fillRect(16, 18, Math.round(130 * kPct), 12);

      // Santa HP Bar (Right)
      ctx.fillStyle = "#121629";
      ctx.fillRect(GAME_W - 148, 16, 134, 16);
      ctx.strokeStyle = "#ff3b5c";
      ctx.lineWidth = 2;
      ctx.strokeRect(GAME_W - 148, 16, 134, 16);
      const sPct = Math.max(0, b.santaHp / b.santaMaxHp);
      const sBarW = Math.round(130 * sPct);
      ctx.fillStyle = "#ff1e42";
      ctx.fillRect(GAME_W - 16 - sBarW, 18, sBarW, 12);

      // Labels for HP bars + VS badge
      drawPopupText(ctx, "KRAMPUS", 56, 10, "#c77dff");
      drawPopupText(ctx, "VS", GAME_W / 2, 24, "#ffe600");
      drawPopupText(ctx, "SANTA", GAME_W - 50, 10, "#ff595e");

      // Controls hint right on the ring apron
      if (!b.result) {
        drawCaption(
          ctx,
          "◀ ▶ STEP   •   ▼ BLOCK   •   SPACE PUNCH!",
          GAME_W / 2,
          GAME_H - 11,
          {
            bg: "rgba(18, 22, 41, 0.88)",
            color: "#fff3b0",
            border: "#ffd166",
          },
        );
      }

      // Particles & floating comic POW! popups
      for (const p of g.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }
      for (const pop of g.popups) {
        drawPopupText(ctx, pop.text, pop.x, pop.y, pop.color);
      }

      ctx.restore();
    }

    function draw() {
      const canvas = canvasRef.current;
      const g = stateRef.current;
      if (!canvas || !g) return;
      const ctx = canvas.getContext("2d");
      ctx.setTransform(RENDER_SCALE, 0, 0, RENDER_SCALE, 0, 0);
      ctx.imageSmoothingEnabled = false;

      if (g.scene === "home") {
        drawKrampusHome(ctx, g);
        return;
      }

      if (g.scene === "boxing") {
        drawBoxing(ctx, g);
        return;
      }

      const lvl = getLevelConfig(g.level);
      const isForest = lvl.theme === "forest";
      const isPeak = lvl.theme === "peak";
      const forestFlash = isForest && (g.forestLightning ?? 0) > 0;

      // Night Sky (moody storm sky with lightning flashes in Forest Chase!)
      ctx.fillStyle = forestFlash
        ? "#52708a"
        : isForest
          ? "#070d12"
          : isPeak
            ? "#140f2d"
            : "#121629";
      ctx.fillRect(0, 0, GAME_W, 66);
      ctx.fillStyle = forestFlash
        ? "#3d566e"
        : isForest
          ? "#0c191c"
          : isPeak
            ? "#24194d"
            : "#1b2240";
      ctx.fillRect(0, 38, GAME_W, 28);

      // Jagged pixel lightning bolt streaking through the stormy Forest Chase sky!
      if (forestFlash && (g.forestLightning ?? 0) > 0.14) {
        const bx = Math.round(g.forestBoltX ?? 180);
        ctx.strokeStyle = "#e0f7ff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(bx, 0);
        ctx.lineTo(bx - 10, 18);
        ctx.lineTo(bx + 4, 30);
        ctx.lineTo(bx - 8, 52);
        ctx.lineTo(bx + 2, 68);
        ctx.stroke();
      }

      // Shimmering Aurora Borealis for Level 3: Candy Cane Peak!
      if (isPeak) {
        for (let x = 0; x < GAME_W; x += 6) {
          const wave = Math.sin(g.clock * 1.8 + x * 0.04) * 6;
          ctx.fillStyle = "rgba(56, 229, 77, 0.22)";
          ctx.fillRect(x, 14 + wave, 6, 12);
          ctx.fillStyle = "rgba(199, 125, 255, 0.2)";
          ctx.fillRect(x, 22 + wave, 6, 10);
        }
      }

      for (const st of g.stars) {
        if (isForest && st.x % 3 !== 0) continue; // Darker cloudier sky in the moody forest
        const bright = Math.sin(g.clock * 3 + st.phase) > 0;
        ctx.fillStyle = bright ? "#fff8d6" : "#6c7a9c";
        ctx.fillRect(st.x, st.y, 1, 1);
      }

      // Pixel Moon (eerie pale sliver-glow in the moody forest)
      ctx.fillStyle = isForest ? "#b7d5c8" : "#fff3b0";
      ctx.fillRect(306, 10, 16, 16);
      ctx.fillRect(304, 12, 20, 12);
      ctx.fillRect(308, 8, 12, 20);
      ctx.fillStyle = isForest ? "#84a59d" : "#e9d884";
      ctx.fillRect(310, 13, 3, 3);
      ctx.fillRect(315, 19, 2, 2);

      // Distant hills
      ctx.fillStyle = isForest ? "#0d211b" : isPeak ? "#b8c0ff" : "#c8ddf0";
      for (let x = 0; x < GAME_W; x += 4) {
        const h = Math.floor(Math.sin(x * 0.03) * 6 + Math.cos(x * 0.07) * 3);
        ctx.fillRect(x, 56 + h, 4, 20);
      }

      // Playable Ground (dark mossy forest floor with almost no snow in Level 2!)
      ctx.fillStyle = isForest ? "#1b2e26" : isPeak ? "#dff5ff" : "#e6f2ff";
      ctx.fillRect(0, 66, GAME_W, GAME_H - 66);

      ctx.fillStyle = isForest ? "#14241e" : isPeak ? "#c6ebff" : "#d4e7fa";
      ctx.fillRect(0, 66, GAME_W, 5);
      ctx.fillRect(88, 108, 42, 4);
      ctx.fillRect(218, 154, 56, 4);
      ctx.fillRect(142, 186, 48, 4);

      if (isForest) {
        // Subtle mossy patches & tiny sparse frost flecks on the dark forest ground
        ctx.fillStyle = "#243b30";
        ctx.fillRect(66, 94, 34, 6);
        ctx.fillRect(174, 128, 44, 6);
        ctx.fillRect(262, 166, 38, 6);
        ctx.fillStyle = "rgba(216, 243, 255, 0.22)";
        ctx.fillRect(110, 146, 12, 2);
        ctx.fillRect(240, 102, 10, 2);
        ctx.fillRect(298, 188, 14, 2);
      }

      // Horizon backdrop per level
      if (isForest) {
        // Big towering dark pine trees lining the entire stormy horizon!
        for (let tx = -6; tx < GAME_W - 10; tx += 22) {
          drawSprite(
            ctx,
            TALL_FOREST_TREE,
            TALL_FOREST_PALETTE,
            tx,
            16 + ((tx * 13) % 10),
            2.3,
          );
        }
        // Low rolling moody forest mist + faint fireflies
        ctx.fillStyle = "rgba(183, 228, 199, 0.08)";
        const mistShift = Math.round((g.clock * 10) % GAME_W);
        ctx.fillRect(mistShift - GAME_W, 74, GAME_W, 14);
        ctx.fillRect(mistShift, 74, GAME_W, 14);
        for (let f = 0; f < 8; f++) {
          const fx = (f * 47 + Math.sin(g.clock * 1.4 + f) * 18 + GAME_W) % GAME_W;
          const fy = 62 + Math.cos(g.clock * 1.8 + f * 2) * 28 + (f % 3) * 28;
          ctx.fillStyle = f % 2 === 0 ? "#ccff33" : "#9d4edd";
          ctx.fillRect(Math.round(fx), Math.round(fy), 2, 2);
        }
      } else if (isPeak) {
        // Candy canes & snowy pines along the icy ridge!
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 12, 43, 1.5);
        drawSprite(ctx, CANDY_CANE, CANDY_CANE_PALETTE, 56, 48, 1.6);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 104, 42, 1.6);
        drawSprite(ctx, CANDY_CANE, CANDY_CANE_PALETTE, 168, 48, 1.6);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 224, 43, 1.5);
        drawSprite(ctx, CANDY_CANE, CANDY_CANE_PALETTE, 282, 48, 1.6);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 326, 42, 1.6);
      } else {
        // Classic Level 1 cottages & pine trees + wooden fence
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 8, 44, 1.5);
        drawSprite(ctx, COTTAGE, COTTAGE_PALETTE, 44, 46, 1.5);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 86, 46, 1.4);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 164, 42, 1.6);
        drawSprite(ctx, COTTAGE, COTTAGE_PALETTE, 202, 46, 1.5);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 250, 46, 1.4);
        drawSprite(ctx, PINE_TREE, PINE_PALETTE, 326, 43, 1.6);

        ctx.fillStyle = "#8d5524";
        ctx.fillRect(0, 68, GAME_W, 2);
        for (let x = 6; x < GAME_W; x += 18) {
          ctx.fillRect(x, 65, 3, 7);
        }
      }

      // Drop-off Sleigh Zone mat (hidden in Forest Chase!)
      if (!isForest) {
        ctx.fillStyle =
          g.krampus.basket.length > 0 ? "rgba(255, 202, 58, 0.25)" : "rgba(157, 2, 8, 0.12)";
        ctx.fillRect(4, 114, 58, 38);
        ctx.strokeStyle = g.krampus.basket.length >= BASKET_CAPACITY ? "#ffca3a" : "#9d0208";
        ctx.lineWidth = 1;
        ctx.strokeRect(4.5, 114.5, 57, 37);
      }

      const renderables = [];

      // Depth-sorted forest trees / giant candy canes in Level 2 & Level 3!
      if (g.obstacles?.length) {
        for (const obs of g.obstacles) {
          renderables.push({
            y: obs.y,
            draw: () => {
              ctx.fillStyle = "rgba(20, 30, 55, 0.24)";
              ctx.fillRect(Math.round(obs.x - 10), Math.round(obs.y - 2), 20, 4);
              if (obs.kind === "candy") {
                drawSprite(ctx, CANDY_CANE, CANDY_CANE_PALETTE, Math.round(obs.x - 8), Math.round(obs.y - 24), 2);
              } else {
                // Big towering dark pine tree inside the Forest Chase yard!
                drawSprite(
                  ctx,
                  TALL_FOREST_TREE,
                  TALL_FOREST_PALETTE,
                  Math.round(obs.x - 18),
                  Math.round(obs.y - 54),
                  2.5,
                );
              }
            },
          });
        }
      }

      if (!isForest) {
        renderables.push({
          y: g.sleigh.y + 18,
          draw: () => {
            // Only draw parked sleigh on the pad when Krampus isn't currently flying it!
            if (!g.krampus.inSleigh) {
              const bounceY = g.sleigh.bounceTimer > 0 ? -Math.sin(g.sleigh.bounceTimer * 25) * 3 : 0;
              ctx.fillStyle = "rgba(20, 30, 55, 0.22)";
              ctx.fillRect(g.sleigh.x + 4, g.sleigh.y + 18, 38, 4);
              drawSprite(ctx, SLEIGH, SLEIGH_PALETTE, g.sleigh.x, g.sleigh.y + bounceY, 2);

              if (g.phase === "playing") {
                const flash = Math.floor(g.clock * 6) % 2 === 0;
                ctx.font = 'bold 5px "Press Start 2P", monospace';
                ctx.textAlign = "center";
                const label = g.krampus.basket.length > 0 ? "FLY HOME!" : "FLY SLEIGH!";
                ctx.fillStyle = "#121629";
                ctx.fillText(label, g.sleigh.x + 26, g.sleigh.y - 4 + (flash ? -1 : 0));
                ctx.fillStyle = g.krampus.basket.length > 0 ? "#ffca3a" : "#00d4ff";
                ctx.fillText(label, g.sleigh.x + 25, g.sleigh.y - 5 + (flash ? -1 : 0));
              }
            } else {
              ctx.font = 'bold 5px "Press Start 2P", monospace';
              ctx.textAlign = "center";
              ctx.fillStyle = g.krampus.basket.length > 0 ? "#ffca3a" : "#0096c7";
              ctx.fillText(
                g.krampus.basket.length > 0 ? "FLY HOME!" : "SLEIGH PAD",
                g.sleigh.x + 26,
                g.sleigh.y + 14,
              );
            }
          },
        });
      }

      for (const kid of g.kids) {
        renderables.push({
          y: kid.y,
          draw: () => {
            const frame = Math.floor(kid.animTimer) % 2 === 0 ? KID_WALK_1 : KID_WALK_2;
            const drawX = Math.round(kid.x - 10);
            const drawY = Math.round(kid.y - 22);

            ctx.fillStyle = "rgba(20, 30, 55, 0.22)";
            ctx.fillRect(Math.round(kid.x - 6), Math.round(kid.y - 1), 12, 3);

            drawSprite(ctx, frame, kid.outfit, drawX, drawY, 2, kid.facingLeft);

            if (kid.isNice) {
              const floatY = Math.round(Math.sin(g.clock * 5 + kid.id) * 1.5);
              drawSprite(ctx, HALO_SPRITE, HALO_PALETTE, drawX + 2, drawY - 7 + floatY, 2);
            }

            if (g.phase === "playing") {
              const tag = kid.panicTimer > 0 ? "RUN!" : kid.quip;
              drawCaption(ctx, tag, kid.x, drawY - (kid.isNice ? 14 : 7), {
                bg: kid.isNice ? "rgba(255, 248, 200, 0.96)" : "rgba(18, 22, 41, 0.92)",
                color: kid.isNice ? "#121629" : "#ffffff",
                border: kid.isNice ? "#f4d35e" : kid.panicTimer > 0 ? "#ff595e" : "#8ecae6",
              });
            }
          },
        });
      }

      // Feisty Guard Reindeer in the village
      if (g.reindeer) {
        const r = g.reindeer;
        renderables.push({
          y: r.y,
          draw: () => {
            const frame = Math.floor(r.animTimer) % 2 === 0 ? REINDEER_WALK_1 : REINDEER_WALK_2;
            const palette = r.hitFlash > 0 ? REINDEER_HIT_PALETTE : REINDEER_PALETTE;
            const drawX = Math.round(r.x - 18);
            const drawY = Math.round(r.y - 26);

            if (!r.defeated) {
              ctx.fillStyle = "rgba(20, 30, 55, 0.28)";
              ctx.fillRect(Math.round(r.x - 12), Math.round(r.y - 1), 24, 4);
            }

            drawSprite(ctx, frame, palette, drawX, drawY, 2, r.facingLeft);

            if (!r.defeated && g.phase === "playing") {
              const hearts = "♥".repeat(r.hp) + "♡".repeat(Math.max(0, r.maxHp - r.hp));
              drawCaption(ctx, `${hearts} ${r.quip}`, r.x, drawY - 8, {
                bg: "rgba(157, 2, 8, 0.94)",
                color: "#fff3b0",
                border: "#ff595e",
              });
            }
          },
        });
      }

      const k = g.krampus;
      renderables.push({
        y: k.inSleigh ? k.y + 6 : k.y,
        draw: () => {
          const hopOffset = k.hopTimer > 0 ? Math.sin((k.hopTimer / 0.22) * Math.PI) * 7 : 0;
          const hoverY = k.inSleigh ? 12 + Math.sin(g.clock * 8) * 3 : 0;
          const wolfMode = isForest && !k.inSleigh;
          // Rhythmic wolf-bounding bounce while loping on all fours!
          const lopeBounce = wolfMode ? Math.abs(Math.sin(k.animTimer * 1.4)) * 4 : 0;

          if (wolfMode) {
            const wolfSprite =
              k.grabTimer > 0
                ? KRAMPUS_WOLF_GRAB
                : Math.floor(k.animTimer) % 2 === 0
                  ? KRAMPUS_WOLF_1
                  : KRAMPUS_WOLF_2;
            const drawX = Math.round(k.x - 22);
            const drawY = Math.round(k.y - 23 - hopOffset - lopeBounce);

            // Wide wolf shadow underneath
            ctx.fillStyle = "rgba(12, 18, 28, 0.3)";
            ctx.fillRect(Math.round(k.x - 16), Math.round(k.y - 1), 32, 4);

            // Peeking naughty kids riding in the dark basket on Wolf Krampus's back
            const basketSideX = k.facingLeft ? drawX + 20 : drawX + 8;
            k.basket.forEach((item, idx) => {
              const wiggleX = Math.round(Math.sin(g.clock * 8 + item.wiggleOffset) * 1.5);
              const stackY = drawY - 4 - idx * 6;
              drawSprite(
                ctx,
                BASKET_KID_HEAD,
                item.outfit,
                basketSideX + wiggleX,
                stackY,
                2,
                !k.facingLeft,
              );
            });

            drawSprite(ctx, wolfSprite, WOLF_KRAMPUS_PALETTE, drawX, drawY, 2, k.facingLeft);

            if (k.grabTimer > 0) {
              const arcX = k.facingLeft ? drawX - 8 : drawX + 42;
              ctx.fillStyle = "#ff1e42";
              ctx.fillRect(arcX, drawY + 8, 6, 3);
              ctx.fillStyle = "#f8f9fa";
              ctx.fillRect(arcX + (k.facingLeft ? -2 : 2), drawY + 13, 6, 3);
              ctx.fillStyle = "#ff1e42";
              ctx.fillRect(arcX, drawY + 18, 6, 3);
            }
            return;
          }

          const sprite =
            k.grabTimer > 0
              ? KRAMPUS_GRAB
              : Math.floor(k.animTimer) % 2 === 0
                ? KRAMPUS_WALK_1
                : KRAMPUS_WALK_2;

          const drawX = Math.round(k.x - 18);
          const drawY = Math.round(k.y - 32 - hopOffset - hoverY);

          // Ground shadow (wider & softer when flying high in the sleigh!)
          ctx.fillStyle = k.inSleigh ? "rgba(20, 30, 55, 0.22)" : "rgba(20, 30, 55, 0.28)";
          ctx.fillRect(
            Math.round(k.x - (k.inSleigh ? 18 : 11)),
            Math.round(k.y - 1),
            k.inSleigh ? 36 : 22,
            4,
          );

          // Peeking naughty kids stacked inside Krampus's basket / flying sleigh
          const basketSideX = k.facingLeft ? drawX + 22 : drawX - 2;
          k.basket.forEach((item, idx) => {
            const wiggleX = Math.round(Math.sin(g.clock * 8 + item.wiggleOffset) * 1.5);
            const stackY = drawY + 6 - idx * 7;
            drawSprite(
              ctx,
              BASKET_KID_HEAD,
              item.outfit,
              basketSideX + wiggleX,
              stackY,
              2,
              !k.facingLeft,
            );
          });

          if (isForest) {
            // Even in the sleigh during Forest Chase, Krampus loses his rainbow colors!
            drawSprite(ctx, sprite, WOLF_KRAMPUS_PALETTE, drawX, drawY, 2, k.facingLeft);
          } else {
            drawRainbowKrampus(ctx, sprite, drawX, drawY, 2, k.facingLeft, g.clock);
          }

          // Flying Sleigh around Krampus when airborne!
          if (k.inSleigh) {
            const sleighX = Math.round(k.x - 22);
            const sleighY = Math.round(k.y - 17 - hopOffset - hoverY);
            ctx.fillStyle = isForest
              ? "#5e1722"
              : RAINBOW_COLORS[Math.floor(g.clock * 12) % RAINBOW_COLORS.length];
            ctx.fillRect(sleighX + 6, sleighY + 19, 32, 2);
            drawSprite(ctx, SLEIGH, SLEIGH_PALETTE, sleighX, sleighY, 2, k.facingLeft);
          }

          if (k.grabTimer > 0) {
            const arcX = k.facingLeft ? drawX - 8 : drawX + 36;
            ctx.fillStyle = isForest ? "#ff1e42" : "#ff3b5c";
            ctx.fillRect(arcX, drawY + 11, 6, 3);
            ctx.fillStyle = isForest ? "#f8f9fa" : "#ffe600";
            ctx.fillRect(arcX + (k.facingLeft ? -2 : 2), drawY + 15, 6, 3);
            ctx.fillStyle = isForest ? "#ff1e42" : "#38e54d";
            ctx.fillRect(arcX + (k.facingLeft ? -2 : 2), drawY + 19, 6, 3);
            ctx.fillStyle = isForest ? "#5e1722" : "#00d4ff";
            ctx.fillRect(arcX, drawY + 23, 6, 3);
          }
        },
      });

      renderables.sort((a, b) => a.y - b.y);
      for (const r of renderables) r.draw();

      for (const p of g.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      for (const pop of g.popups) {
        drawPopupText(ctx, pop.text, pop.x, pop.y, pop.color);
      }

      ctx.fillStyle = isForest ? "rgba(216, 243, 255, 0.45)" : "#ffffff";
      g.snow.forEach((s, idx) => {
        // Much less snow in the moody Forest Chase level!
        if (isForest && idx % 4 !== 0) return;
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      });

      // Dramatic lightning flash illumination across the moody forest!
      if (forestFlash) {
        ctx.fillStyle = `rgba(216, 243, 255, ${Math.min(0.28, (g.forestLightning ?? 0) * 0.85)})`;
        ctx.fillRect(0, 0, GAME_W, GAME_H);
      }

      if (pointerTargetRef.current && g.phase === "playing") {
        const pt = pointerTargetRef.current;
        ctx.strokeStyle = "#b82936";
        ctx.lineWidth = 1;
        ctx.strokeRect(Math.round(pt.x - 4) + 0.5, Math.round(pt.y - 4) + 0.5, 8, 8);
      }
    }

    function loop(now) {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      update(dt);
      draw();
      rafId = requestAnimationFrame(loop);
    }

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, []);

  function handleCanvasPointer(e) {
    sfx.unlock();
    if (!stateRef.current || stateRef.current.phase !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * GAME_W;
    const y = ((e.clientY - rect.top) / rect.height) * GAME_H;

    const g = stateRef.current;
    const k = g.krampus;

    // Level 4: In the Santa Boxing Ring, tapping Santa steps in & punches, tapping left steps back!
    if (g.scene === "boxing" && g.boxing) {
      const b = g.boxing;
      if (b.result === "lose") {
        startSantaBoxing(g);
        return;
      }
      if (Math.abs(x - b.santaX) < 62 || x > b.krampusX + 35) {
        if (b.santaX - b.krampusX <= 98) {
          triggerScoop();
        } else {
          pointerTargetRef.current = { x: b.santaX - 76, y: 150, autoScoop: true };
        }
      } else {
        pointerTargetRef.current = { x: Math.max(58, x), y: 150, autoScoop: false };
      }
      return;
    }

    // Inside Krampus's Home, tapping the left EXIT door walks straight out
    if (g.scene === "home" && x < 44 && y > 106 && y < 170) {
      pointerTargetRef.current = { x: 26, y: 142, autoScoop: false };
      return;
    }

    // In the village, tapping the Sleigh Pad walks/flies straight to it
    if (g.scene === "village" && x < 64 && y > 108 && y < 162) {
      pointerTargetRef.current = { x: g.sleigh.x + 28, y: g.sleigh.y + 14, autoScoop: false };
      return;
    }

    const dist = Math.hypot(x - k.x, y - k.y);
    if (dist < 32) {
      k.facingLeft = x < k.x;
      triggerScoop();
    } else {
      pointerTargetRef.current = {
        x: Math.max(24, Math.min(GAME_W - 22, x)),
        y: Math.max(g.scene === "home" ? 96 : k.inSleigh ? 44 : YARD_TOP, Math.min(YARD_BOTTOM, y)),
        autoScoop: true,
      };
    }
  }

  function bindTouchKey(code) {
    return {
      onPointerDown: (e) => {
        e.preventDefault();
        sfx.unlock();
        keysRef.current.add(code);
      },
      onPointerUp: (e) => {
        e.preventDefault();
        keysRef.current.delete(code);
      },
      onPointerLeave: () => keysRef.current.delete(code),
      onPointerCancel: () => keysRef.current.delete(code),
    };
  }

  return (
    <div className="kf-page" style={styles.page}>
      <div className="kf-cabinet" style={styles.cabinet}>
        <header className="kf-hud" style={styles.hudBar}>
          <div className="kf-title-badge" style={styles.titleBadge}>
            KRAMPUS FIGHT!
          </div>
          <div className="kf-stats-row" style={styles.statsRow}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>LVL {hud.level}</span>
              <span className="kf-stat-value" style={{ ...styles.statValue, color: "#00d4ff" }}>
                {hud.levelProgress}/{hud.levelGoal}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>SCORE</span>
              <span className="kf-stat-value" style={styles.statValue}>
                {String(hud.score).padStart(5, "0")}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>BASKET</span>
              <span
                className="kf-stat-value"
                style={{
                  ...styles.statValue,
                  color: hud.basketCount >= BASKET_CAPACITY ? "#ffca3a" : "#ff6b9d",
                }}
              >
                {hud.basketCount}/{BASKET_CAPACITY}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>AT HOME</span>
              <span className="kf-stat-value" style={{ ...styles.statValue, color: "#8ac926" }}>
                {hud.homeCount}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>{mode === "arcade" ? "TIME" : "SCOOPED"}</span>
              <span className="kf-stat-value" style={styles.statValue}>
                {mode === "arcade" ? `${hud.timeLeft}s` : hud.scoopedTotal}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                setShowIdeas(true);
              }}
              style={styles.ideasBtn}
              title="See all of Isla's silly ideas!"
            >
              ISLA&apos;S IDEAS ({ISLA_IDEAS.length})
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.unlock();
                setMuted((m) => !m);
              }}
              style={styles.smallBtn}
              title={muted ? "Unmute music & 8-bit sounds" : "Mute music & 8-bit sounds"}
            >
              {muted ? "SOUND OFF" : "SOUND ON"}
            </button>
          </div>
        </header>

        <div style={styles.screenWrap}>
          <canvas
            ref={canvasRef}
            width={GAME_W * RENDER_SCALE}
            height={GAME_H * RENDER_SCALE}
            onPointerDown={handleCanvasPointer}
            style={styles.canvas}
          />

          {phase === "title" && (
            <div className="kf-overlay" style={styles.overlay}>
              <h1 style={styles.overlayTitle}>KRAMPUS FIGHT!</h1>
              <p className="kf-overlay-sub" style={styles.overlaySub}>
                Scoop up 3 naughty kids into Krampus&apos;s basket to take them to{" "}
                <strong style={{ color: "#ffca3a" }}>Krampus&apos;s Home!</strong>
                <br />
                (Don&apos;t scoop the Nice Kids with golden halos!)
              </p>
              <div style={styles.btnRow}>
                <button type="button" onClick={() => startGame("arcade")} style={styles.primaryBtn}>
                  PLAY 60s ARCADE
                </button>
                <button type="button" onClick={() => startGame("endless")} style={styles.secondaryBtn}>
                  ENDLESS FREE PLAY
                </button>
              </div>
              <p className="kf-controls-hint" style={styles.controlsHint}>
                MOVE: Arrow Keys / WASD / Click Snow &nbsp;•&nbsp; SCOOP: SPACE or Click Kid
              </p>
            </div>
          )}

          {phase === "gameover" && (
            <div className="kf-overlay" style={styles.overlay}>
              <h2 style={styles.overlayTitle}>TIME&apos;S UP!</h2>
              <p className="kf-overlay-sub" style={styles.overlaySub}>
                Naughty Kids Scooped: <strong style={{ color: "#ffca3a" }}>{hud.scoopedTotal}</strong>
                <br />
                Final Score: <strong style={{ color: "#8ac926" }}>{hud.score}</strong> &nbsp;|&nbsp;
                Best: <strong style={{ color: "#4cc9f0" }}>{hud.highScore}</strong>
              </p>
              <div style={styles.btnRow}>
                <button type="button" onClick={() => startGame("arcade")} style={styles.primaryBtn}>
                  PLAY AGAIN
                </button>
                <button type="button" onClick={() => startGame("endless")} style={styles.secondaryBtn}>
                  ENDLESS MODE
                </button>
              </div>
            </div>
          )}

          {showIdeas && (
            <div style={styles.ideasOverlay} onClick={() => setShowIdeas(false)}>
              <div style={styles.ideasModal} onClick={(e) => e.stopPropagation()}>
                <div style={styles.ideasHeader}>
                  <h2 style={styles.ideasTitle}>ISLA&apos;S SILLY IDEAS!</h2>
                  <button
                    type="button"
                    onClick={() => setShowIdeas(false)}
                    style={styles.smallBtn}
                  >
                    CLOSE ✕
                  </button>
                </div>
                <div style={styles.ideasList}>
                  {ISLA_IDEAS.map((idea, idx) => (
                    <div key={idea.title} style={styles.ideaCard}>
                      <div style={styles.ideaCardTitle}>
                        #{idx + 1} {idea.title}
                      </div>
                      {idea.details.map((d, i) => (
                        <p key={i} style={styles.ideaCardBody}>
                          • {d}
                        </p>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Thumb-friendly on-screen controller for mobile portrait mode */}
        {phase === "playing" && (
          <div className="kf-touch-pad">
            <div style={styles.dpad}>
              <div />
              <button type="button" style={styles.dpadBtn} {...bindTouchKey("ArrowUp")}>
                ▲
              </button>
              <div />
              <button type="button" style={styles.dpadBtn} {...bindTouchKey("ArrowLeft")}>
                ◀
              </button>
              <div style={styles.dpadCenter} />
              <button type="button" style={styles.dpadBtn} {...bindTouchKey("ArrowRight")}>
                ▶
              </button>
              <div />
              <button type="button" style={styles.dpadBtn} {...bindTouchKey("ArrowDown")}>
                ▼
              </button>
              <div />
            </div>

            <div style={styles.touchActions}>
              <button
                type="button"
                onPointerDown={(e) => {
                  e.preventDefault();
                  triggerScoop();
                }}
                style={styles.touchScoopBtn}
              >
                {scene === "boxing"
                  ? "PUNCH SANTA!"
                  : scene === "home"
                    ? "RING BELL!"
                    : "SCOOP / BONK!"}
              </button>
              {scene === "boxing" ? (
                <button
                  type="button"
                  style={styles.touchFlyBtn}
                  {...bindTouchKey("ArrowDown")}
                >
                  HOLD TO BLOCK!
                </button>
              ) : scene === "home" ? (
                <button
                  type="button"
                  onPointerDown={(e) => {
                    e.preventDefault();
                    returnToVillage();
                  }}
                  style={styles.touchSecondaryBtn}
                >
                  BACK TO VILLAGE
                </button>
              ) : (
                <div style={styles.touchSubRow}>
                  {hud.levelName !== "FOREST CHASE" && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        toggleSleigh();
                      }}
                      style={styles.touchFlyBtn}
                    >
                      {inSleigh ? "LAND" : "FLY!"}
                    </button>
                  )}
                  {hud.basketCount > 0 && (
                    <button
                      type="button"
                      onPointerDown={(e) => {
                        e.preventDefault();
                        startFlightHome();
                      }}
                      style={styles.touchHomeBtn}
                    >
                      LAIR ({hud.basketCount})
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <footer className="kf-footer" style={styles.footer}>
          <div className="kf-legend" style={styles.controlsLegend}>
            <span>ARROWS: Move (Walk to Sleigh to Fly!)</span>
            <span>SPACE: Scoop / Bonk / Ring Bell</span>
          </div>
          <div className="kf-footer-actions" style={styles.footerActions}>
            {phase === "playing" && (
              <>
                {scene === "boxing" ? (
                  <button
                    type="button"
                    onClick={triggerScoop}
                    className="kf-desktop-only"
                    style={styles.scoopBtn}
                  >
                    PUNCH! (SPACE)
                  </button>
                ) : scene === "home" ? (
                  <>
                    <button
                      type="button"
                      onClick={triggerScoop}
                      className="kf-desktop-only"
                      style={styles.scoopBtn}
                    >
                      RING BELL! (SPACE)
                    </button>
                    <button
                      type="button"
                      onClick={returnToVillage}
                      className="kf-desktop-only"
                      style={styles.primarySmallBtn}
                    >
                      {hud.levelProgress >= hud.levelGoal
                        ? `NEXT: LVL ${hud.level + 1}!`
                        : "BACK TO CHASE!"}
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={triggerScoop}
                      className="kf-desktop-only"
                      style={styles.scoopBtn}
                    >
                      SCOOP! (SPACE)
                    </button>
                    {hud.levelName !== "FOREST CHASE" && (
                      <button
                        type="button"
                        onClick={toggleSleigh}
                        className="kf-desktop-only"
                        style={styles.flyBtn}
                      >
                        {inSleigh ? "LAND SLEIGH" : "FLY SLEIGH!"}
                      </button>
                    )}
                    {hud.basketCount > 0 && (
                      <button
                        type="button"
                        onClick={startFlightHome}
                        className="kf-desktop-only"
                        style={styles.primarySmallBtn}
                      >
                        {hud.levelName === "FOREST CHASE"
                          ? `TO LAIR! (${hud.basketCount})`
                          : `FLY HOME! (${hud.basketCount})`}
                      </button>
                    )}
                    {hud.basketCount === 0 && hud.homeCount > 0 && (
                      <button type="button" onClick={enterKrampusHome} style={styles.smallBtn}>
                        VISIT HOME ({hud.homeCount})
                      </button>
                    )}
                  </>
                )}
                <button
                  type="button"
                  onClick={() => startGame(mode === "arcade" ? "endless" : "arcade")}
                  style={styles.smallBtn}
                >
                  {mode === "arcade" ? "SWITCH TO ENDLESS" : "SWITCH TO 60s"}
                </button>
              </>
            )}
          </div>
        </footer>
      </div>
    </div>
  );
}

const pixelFont = '"Press Start 2P", Consolas, "Courier New", monospace';

const styles = {
  page: {
    minHeight: "100vh",
    background: "radial-gradient(circle at top, #1f294d 0%, #0d1121 75%)",
    color: "#f8fafc",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    boxSizing: "border-box",
    fontFamily: pixelFont,
  },
  cabinet: {
    width: "100%",
    maxWidth: "920px",
    background: "#181d33",
    border: "4px solid #3c4875",
    borderRadius: "12px",
    boxShadow: "0 20px 50px rgba(0, 0, 0, 0.55)",
    overflow: "hidden",
  },
  hudBar: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    padding: "12px 16px",
    background: "#101426",
    borderBottom: "3px solid #2d3659",
  },
  titleBadge: {
    background:
      "linear-gradient(90deg, #ff3b5c, #ff8800, #ffe600, #38e54d, #00d4ff, #c77dff)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    fontSize: "14px",
    letterSpacing: "1px",
  },
  statsRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "12px",
  },
  statBox: {
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-end",
    gap: "3px",
  },
  statLabel: {
    fontSize: "7px",
    color: "#94a3b8",
  },
  statValue: {
    fontSize: "12px",
    color: "#fff3b0",
  },
  screenWrap: {
    position: "relative",
    width: "100%",
    aspectRatio: `${GAME_W} / ${GAME_H}`,
    background: "#121629",
  },
  canvas: {
    width: "100%",
    height: "100%",
    display: "block",
    imageRendering: "pixelated",
    cursor: "crosshair",
    touchAction: "none",
  },
  overlay: {
    position: "absolute",
    inset: 0,
    background: "rgba(12, 16, 32, 0.78)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: "20px",
    gap: "16px",
  },
  overlayTitle: {
    margin: 0,
    fontSize: "clamp(18px, 3.5vw, 30px)",
    color: "#ff595e",
    textShadow: "3px 3px 0 #370617",
  },
  overlaySub: {
    margin: 0,
    fontSize: "clamp(9px, 1.4vw, 11px)",
    lineHeight: 1.9,
    color: "#e2e8f0",
    maxWidth: "560px",
  },
  btnRow: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "12px",
  },
  primaryBtn: {
    fontFamily: pixelFont,
    fontSize: "11px",
    padding: "12px 18px",
    background: "#d90429",
    color: "#ffffff",
    border: "3px solid #ffccd5",
    borderRadius: "6px",
    cursor: "pointer",
    boxShadow: "0 4px 0 #6a040f",
  },
  secondaryBtn: {
    fontFamily: pixelFont,
    fontSize: "11px",
    padding: "12px 18px",
    background: "#2b3a67",
    color: "#fff3b0",
    border: "3px solid #8ecae6",
    borderRadius: "6px",
    cursor: "pointer",
    boxShadow: "0 4px 0 #14213d",
  },
  controlsHint: {
    margin: 0,
    fontSize: "8px",
    color: "#94a3b8",
    lineHeight: 1.7,
  },
  footer: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "10px",
    padding: "10px 16px",
    background: "#101426",
    borderTop: "3px solid #2d3659",
  },
  controlsLegend: {
    display: "flex",
    flexWrap: "wrap",
    gap: "14px",
    fontSize: "8px",
    color: "#cbd5e1",
  },
  footerActions: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  scoopBtn: {
    fontFamily: pixelFont,
    fontSize: "9px",
    padding: "8px 12px",
    background: "#e63946",
    color: "#ffffff",
    border: "2px solid #ffb3c1",
    borderRadius: "6px",
    cursor: "pointer",
  },
  primarySmallBtn: {
    fontFamily: pixelFont,
    fontSize: "8px",
    padding: "8px 11px",
    background: "#2d6a4f",
    color: "#fff3b0",
    border: "2px solid #95d5b2",
    borderRadius: "6px",
    cursor: "pointer",
  },
  flyBtn: {
    fontFamily: pixelFont,
    fontSize: "8px",
    padding: "8px 11px",
    background: "#0077b6",
    color: "#ffffff",
    border: "2px solid #90e0ef",
    borderRadius: "6px",
    cursor: "pointer",
  },
  ideasBtn: {
    fontFamily: pixelFont,
    fontSize: "8px",
    padding: "7px 10px",
    background: "#5a189a",
    color: "#fff3b0",
    border: "2px solid #c77dff",
    borderRadius: "6px",
    cursor: "pointer",
  },
  ideasOverlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(10, 14, 28, 0.88)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "16px",
    zIndex: 50,
  },
  ideasModal: {
    width: "100%",
    maxWidth: "660px",
    maxHeight: "85dvh",
    background: "#181d33",
    border: "3px solid #c77dff",
    borderRadius: "10px",
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
    boxShadow: "0 16px 40px rgba(0, 0, 0, 0.65)",
  },
  ideasHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "12px 14px",
    background: "#101426",
    borderBottom: "2px solid #3c4875",
  },
  ideasTitle: {
    margin: 0,
    fontSize: "12px",
    color: "#ffe600",
  },
  ideasList: {
    padding: "12px 14px",
    overflowY: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    textAlign: "left",
  },
  ideaCard: {
    background: "#101426",
    border: "2px solid #2d3659",
    borderRadius: "8px",
    padding: "10px 12px",
  },
  ideaCardTitle: {
    fontSize: "9px",
    color: "#ff66c4",
    marginBottom: "6px",
    lineHeight: 1.5,
  },
  ideaCardBody: {
    margin: "4px 0 0",
    fontFamily: '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif',
    fontSize: "12px",
    color: "#e2e8f0",
    lineHeight: 1.45,
  },
  dpad: {
    display: "grid",
    gridTemplateColumns: "46px 46px 46px",
    gridTemplateRows: "46px 46px 46px",
    gap: "4px",
    flexShrink: 0,
  },
  dpadBtn: {
    fontFamily: pixelFont,
    fontSize: "16px",
    background: "#232c4d",
    color: "#fff3b0",
    border: "2px solid #4c5c96",
    borderRadius: "8px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    touchAction: "none",
    cursor: "pointer",
  },
  dpadCenter: {
    background: "#181d33",
    borderRadius: "6px",
  },
  touchActions: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    maxWidth: "190px",
  },
  touchScoopBtn: {
    fontFamily: pixelFont,
    fontSize: "10px",
    padding: "16px 10px",
    background: "#e63946",
    color: "#ffffff",
    border: "3px solid #ffb3c1",
    borderRadius: "10px",
    boxShadow: "0 4px 0 #6a040f",
    touchAction: "none",
    cursor: "pointer",
  },
  touchSubRow: {
    display: "flex",
    gap: "8px",
  },
  touchFlyBtn: {
    flex: 1,
    fontFamily: pixelFont,
    fontSize: "9px",
    padding: "12px 8px",
    background: "#0077b6",
    color: "#ffffff",
    border: "2px solid #90e0ef",
    borderRadius: "8px",
    touchAction: "none",
    cursor: "pointer",
  },
  touchHomeBtn: {
    flex: 1,
    fontFamily: pixelFont,
    fontSize: "8px",
    padding: "12px 6px",
    background: "#2d6a4f",
    color: "#fff3b0",
    border: "2px solid #95d5b2",
    borderRadius: "8px",
    touchAction: "none",
    cursor: "pointer",
  },
  touchSecondaryBtn: {
    fontFamily: pixelFont,
    fontSize: "9px",
    padding: "12px 8px",
    background: "#2d6a4f",
    color: "#fff3b0",
    border: "2px solid #95d5b2",
    borderRadius: "8px",
    touchAction: "none",
    cursor: "pointer",
  },
  smallBtn: {
    fontFamily: pixelFont,
    fontSize: "8px",
    padding: "7px 10px",
    background: "#232c4d",
    color: "#e2e8f0",
    border: "2px solid #4c5c96",
    borderRadius: "6px",
    cursor: "pointer",
  },
};
