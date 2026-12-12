import React, { useEffect, useRef, useState } from "react";
import {
  BASKET_KID_HEAD,
  COTTAGE,
  COTTAGE_PALETTE,
  HALO_PALETTE,
  HALO_SPRITE,
  KID_OUTFITS,
  KID_WALK_1,
  KID_WALK_2,
  KRAMPUS_GRAB,
  KRAMPUS_PALETTE,
  KRAMPUS_WALK_1,
  KRAMPUS_WALK_2,
  NICE_KID_OUTFIT,
  PINE_PALETTE,
  PINE_TREE,
  SLEIGH,
  SLEIGH_PALETTE,
  drawSprite,
} from "./game/sprites.js";
import { sfx } from "./game/sound.js";

const GAME_W = 360;
const GAME_H = 220;
const YARD_TOP = 72;
const YARD_BOTTOM = GAME_H - 22;
const BASKET_CAPACITY = 5;
const ROUND_SECONDS = 60;

const NAUGHTY_QUIPS = [
  "NO BEDTIME!",
  "ATE COOKIES!",
  "HID BROCCOLI!",
  "DREW ON WALL!",
  "STOLE HAT!",
  "JUMPED ON BED!",
  "NO HOMEWORK!",
  "SNOWBALL!",
];

const NICE_QUIPS = [
  "BRUSHED TEETH!",
  "SHARED TOYS!",
  "ATE VEGGIES!",
  "TIDIED ROOM!",
];

const PANIC_QUIPS = ["EEK!", "AAAH!", "NOOO!", "HEEHEE!"];
const YOINK_QUIPS = ["YOINK!", "GOTCHA!", "IN THE BASKET!", "BWAHAHA!"];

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
  const [muted, setMuted] = useState(false);
  const [hud, setHud] = useState({
    score: 0,
    highScore: 0,
    scoopedTotal: 0,
    basketCount: 0,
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

    return {
      mode: selectedMode,
      phase: "playing",
      nextKidId: idCounter,
      score: 0,
      highScore: currentHighScore,
      scoopedTotal: 0,
      timeLeft: ROUND_SECONDS,
      sleighDeliveredCount: 0,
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
        basket: [],
      },
      sleigh: {
        x: 10,
        y: 122,
        bounceTimer: 0,
      },
      kids,
      particles: [],
      popups: [],
      snow: createSnowflakes(55),
      stars: createStars(34),
      spawnTimer: 1.5,
      clock: 0,
    };
  }

  function startGame(nextMode = mode) {
    setMode(nextMode);
    const prevHigh = stateRef.current?.highScore ?? hud.highScore;
    stateRef.current = initGameState(nextMode, prevHigh);
    pointerTargetRef.current = null;
    setPhase("playing");
    setHud({
      score: 0,
      highScore: prevHigh,
      scoopedTotal: 0,
      basketCount: 0,
      timeLeft: ROUND_SECONDS,
    });
  }

  function triggerScoop() {
    const g = stateRef.current;
    if (!g || g.phase !== "playing") return;
    const k = g.krampus;
    if (k.grabCooldown > 0) return;

    k.grabTimer = 0.24;
    k.grabCooldown = 0.26;

    const grabReachX = k.facingLeft ? k.x - 12 : k.x + 16;
    const grabReachY = k.y + 4;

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
      text: pick(YOINK_QUIPS),
      color: "#ff595e",
      life: 0.95,
    });

    for (let p = 0; p < 12; p++) {
      g.particles.push({
        x: target.x,
        y: target.y - 4,
        vx: rand(-55, 55),
        vy: rand(-70, -15),
        color: p % 2 === 0 ? "#ffffff" : target.outfit.H,
        size: 2,
        life: rand(0.35, 0.7),
      });
    }
  }

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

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

      if (g.mode === "arcade") {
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
            timeLeft: 0,
          });
          return;
        }
      }

      const k = g.krampus;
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
      if (len > 0.01) {
        const nx = mx / len;
        const ny = my / len;
        const carrySlowdown = 1 - k.basket.length * 0.03;
        k.x += nx * k.speed * carrySlowdown * dt;
        k.y += ny * k.speed * 0.85 * carrySlowdown * dt;
        if (Math.abs(nx) > 0.1) k.facingLeft = nx < 0;
        k.animTimer += dt * 8;
        k.stompSoundTimer -= dt;
        if (k.stompSoundTimer <= 0) {
          k.stompSoundTimer = 0.28;
          sfx.stomp(mutedRef.current);
        }
      }

      k.x = Math.max(24, Math.min(GAME_W - 22, k.x));
      k.y = Math.max(YARD_TOP, Math.min(YARD_BOTTOM, k.y));
      k.grabTimer = Math.max(0, k.grabTimer - dt);
      k.grabCooldown = Math.max(0, k.grabCooldown - dt);
      k.hopTimer = Math.max(0, k.hopTimer - dt);
      g.sleigh.bounceTimer = Math.max(0, g.sleigh.bounceTimer - dt);

      // Delivery to Krampus Sleigh on the left
      const sleighDist = Math.hypot(k.x - (g.sleigh.x + 28), k.y - (g.sleigh.y + 14));
      if (sleighDist < 34 && k.basket.length > 0) {
        const count = k.basket.length;
        const fullBonus = count >= BASKET_CAPACITY ? 250 : 0;
        const points = count * 50 + fullBonus;
        g.score += points;
        if (g.score > g.highScore) g.highScore = g.score;
        g.sleighDeliveredCount += count;
        k.basket = [];
        g.sleigh.bounceTimer = 0.35;
        sfx.deliver(mutedRef.current);

        g.popups.push({
          x: g.sleigh.x + 48,
          y: g.sleigh.y - 12,
          text: fullBonus > 0 ? `FULL BASKET! +${points}!` : `DELIVERED! +${points}`,
          color: "#ffe066",
          life: 1.35,
        });

        for (let p = 0; p < 18; p++) {
          g.particles.push({
            x: g.sleigh.x + 24,
            y: g.sleigh.y + 6,
            vx: rand(-65, 65),
            vy: rand(-90, -20),
            color: pick(["#ffe066", "#ff595e", "#8ac926", "#4cc9f0", "#ffffff"]),
            size: 2,
            life: rand(0.45, 0.95),
          });
        }
      }

      g.spawnTimer -= dt;
      const naughtyCount = g.kids.filter((kid) => !kid.isNice).length;
      if (g.spawnTimer <= 0 && g.kids.length < 9) {
        g.spawnTimer = naughtyCount < 4 ? 0.7 : 1.7;
        const spawnNice = g.kids.filter((kid) => kid.isNice).length < 2 && Math.random() < 0.22;
        g.kids.push(spawnKid(g.nextKidId++, spawnNice, true));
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
        setHud({
          score: g.score,
          highScore: g.highScore,
          scoopedTotal: g.scoopedTotal,
          basketCount: k.basket.length,
          timeLeft: Math.ceil(g.timeLeft),
        });
      }
    }

    function draw() {
      const canvas = canvasRef.current;
      const g = stateRef.current;
      if (!canvas || !g) return;
      const ctx = canvas.getContext("2d");
      ctx.imageSmoothingEnabled = false;

      // Night Sky
      ctx.fillStyle = "#121629";
      ctx.fillRect(0, 0, GAME_W, 66);
      ctx.fillStyle = "#1b2240";
      ctx.fillRect(0, 38, GAME_W, 28);

      for (const st of g.stars) {
        const bright = Math.sin(g.clock * 3 + st.phase) > 0;
        ctx.fillStyle = bright ? "#fff8d6" : "#6c7a9c";
        ctx.fillRect(st.x, st.y, 1, 1);
      }

      // Pixel Moon
      ctx.fillStyle = "#fff3b0";
      ctx.fillRect(306, 10, 16, 16);
      ctx.fillRect(304, 12, 20, 12);
      ctx.fillRect(308, 8, 12, 20);
      ctx.fillStyle = "#e9d884";
      ctx.fillRect(310, 13, 3, 3);
      ctx.fillRect(315, 19, 2, 2);

      // Snowy hills
      ctx.fillStyle = "#c8ddf0";
      for (let x = 0; x < GAME_W; x += 4) {
        const h = Math.floor(Math.sin(x * 0.03) * 6 + Math.cos(x * 0.07) * 3);
        ctx.fillRect(x, 56 + h, 4, 20);
      }

      // Snowy Village Ground
      ctx.fillStyle = "#e6f2ff";
      ctx.fillRect(0, 66, GAME_W, GAME_H - 66);

      ctx.fillStyle = "#d4e7fa";
      ctx.fillRect(0, 66, GAME_W, 4);
      ctx.fillRect(88, 108, 42, 3);
      ctx.fillRect(218, 154, 56, 3);
      ctx.fillRect(142, 186, 48, 3);

      // Cottages & pine trees
      drawSprite(ctx, PINE_TREE, PINE_PALETTE, 8, 44, 1.5);
      drawSprite(ctx, COTTAGE, COTTAGE_PALETTE, 44, 46, 1.5);
      drawSprite(ctx, PINE_TREE, PINE_PALETTE, 86, 46, 1.4);
      drawSprite(ctx, PINE_TREE, PINE_PALETTE, 164, 42, 1.6);
      drawSprite(ctx, COTTAGE, COTTAGE_PALETTE, 202, 46, 1.5);
      drawSprite(ctx, PINE_TREE, PINE_PALETTE, 250, 46, 1.4);
      drawSprite(ctx, PINE_TREE, PINE_PALETTE, 326, 43, 1.6);

      // Wooden fence
      ctx.fillStyle = "#8d5524";
      ctx.fillRect(0, 68, GAME_W, 2);
      for (let x = 6; x < GAME_W; x += 18) {
        ctx.fillRect(x, 65, 3, 7);
      }

      // Drop-off Sleigh Zone mat
      ctx.fillStyle =
        g.krampus.basket.length > 0 ? "rgba(255, 202, 58, 0.25)" : "rgba(157, 2, 8, 0.12)";
      ctx.fillRect(4, 114, 58, 38);
      ctx.strokeStyle = g.krampus.basket.length >= BASKET_CAPACITY ? "#ffca3a" : "#9d0208";
      ctx.lineWidth = 1;
      ctx.strokeRect(4.5, 114.5, 57, 37);

      const renderables = [];

      renderables.push({
        y: g.sleigh.y + 18,
        draw: () => {
          const bounceY = g.sleigh.bounceTimer > 0 ? -Math.sin(g.sleigh.bounceTimer * 25) * 3 : 0;
          ctx.fillStyle = "rgba(20, 30, 55, 0.22)";
          ctx.fillRect(g.sleigh.x + 4, g.sleigh.y + 18, 38, 4);
          drawSprite(ctx, SLEIGH, SLEIGH_PALETTE, g.sleigh.x, g.sleigh.y + bounceY, 2);

          if (g.phase === "playing" && g.krampus.basket.length > 0) {
            const flash = Math.floor(g.clock * 6) % 2 === 0;
            ctx.font = 'bold 6px "Press Start 2P", monospace';
            ctx.textAlign = "center";
            ctx.fillStyle = "#121629";
            ctx.fillText(
              g.krampus.basket.length >= BASKET_CAPACITY ? "DROP HERE!" : "SLEIGH",
              g.sleigh.x + 24,
              g.sleigh.y - 4 + (flash ? -1 : 0),
            );
            ctx.fillStyle = g.krampus.basket.length >= BASKET_CAPACITY ? "#ffca3a" : "#ffffff";
            ctx.fillText(
              g.krampus.basket.length >= BASKET_CAPACITY ? "DROP HERE!" : "SLEIGH",
              g.sleigh.x + 23,
              g.sleigh.y - 5 + (flash ? -1 : 0),
            );
          }
        },
      });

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
              ctx.font = '5px "Press Start 2P", monospace';
              ctx.textAlign = "center";
              const tag = kid.panicTimer > 0 ? "RUN!" : kid.quip;
              const tw = ctx.measureText(tag).width + 6;
              const bx = Math.round(kid.x - tw / 2);
              const by = drawY - (kid.isNice ? 16 : 10);
              ctx.fillStyle = kid.isNice ? "rgba(255, 243, 176, 0.92)" : "rgba(18, 22, 41, 0.8)";
              ctx.fillRect(bx, by, tw, 8);
              ctx.fillStyle = kid.isNice ? "#121629" : "#ffffff";
              ctx.fillText(tag, Math.round(kid.x), by + 6);
            }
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

          ctx.fillStyle = "rgba(20, 30, 55, 0.28)";
          ctx.fillRect(Math.round(k.x - 11), Math.round(k.y - 1), 22, 4);

          // Peeking naughty kids stacked inside Krampus's basket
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

          drawSprite(ctx, sprite, KRAMPUS_PALETTE, drawX, drawY, 2, k.facingLeft);

          if (k.grabTimer > 0) {
            ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
            const arcX = k.facingLeft ? drawX - 8 : drawX + 36;
            ctx.fillRect(arcX, drawY + 12, 6, 3);
            ctx.fillRect(arcX + (k.facingLeft ? -2 : 2), drawY + 17, 5, 3);
            ctx.fillRect(arcX, drawY + 22, 6, 3);
          }
        },
      });

      renderables.sort((a, b) => a.y - b.y);
      for (const r of renderables) r.draw();

      for (const p of g.particles) {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
      }

      ctx.font = '6px "Press Start 2P", monospace';
      ctx.textAlign = "center";
      for (const pop of g.popups) {
        ctx.fillStyle = "#121629";
        ctx.fillText(pop.text, Math.round(pop.x) + 1, Math.round(pop.y) + 1);
        ctx.fillStyle = pop.color;
        ctx.fillText(pop.text, Math.round(pop.x), Math.round(pop.y));
      }

      ctx.fillStyle = "#ffffff";
      for (const s of g.snow) {
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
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
    if (!stateRef.current || stateRef.current.phase !== "playing") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * GAME_W;
    const y = ((e.clientY - rect.top) / rect.height) * GAME_H;

    const k = stateRef.current.krampus;
    const dist = Math.hypot(x - k.x, y - k.y);
    if (dist < 30) {
      k.facingLeft = x < k.x;
      triggerScoop();
    } else {
      pointerTargetRef.current = {
        x: Math.max(24, Math.min(GAME_W - 22, x)),
        y: Math.max(YARD_TOP, Math.min(YARD_BOTTOM, y)),
        autoScoop: x > 62,
      };
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.cabinet}>
        <header style={styles.hudBar}>
          <div style={styles.titleBadge}>KRAMPUS SCOOP!</div>
          <div style={styles.statsRow}>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>SCORE</span>
              <span style={styles.statValue}>{String(hud.score).padStart(5, "0")}</span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>BASKET</span>
              <span
                style={{
                  ...styles.statValue,
                  color: hud.basketCount >= BASKET_CAPACITY ? "#ffca3a" : "#ff6b9d",
                }}
              >
                {hud.basketCount}/{BASKET_CAPACITY}
              </span>
            </div>
            <div style={styles.statBox}>
              <span style={styles.statLabel}>{mode === "arcade" ? "TIME" : "SCOOPED"}</span>
              <span style={styles.statValue}>
                {mode === "arcade" ? `${hud.timeLeft}s` : hud.scoopedTotal}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setMuted((m) => !m)}
              style={styles.smallBtn}
              title={muted ? "Unmute 8-bit sounds" : "Mute 8-bit sounds"}
            >
              {muted ? "SFX OFF" : "SFX ON"}
            </button>
          </div>
        </header>

        <div style={styles.screenWrap}>
          <canvas
            ref={canvasRef}
            width={GAME_W}
            height={GAME_H}
            onPointerDown={handleCanvasPointer}
            style={styles.canvas}
          />

          {phase === "title" && (
            <div style={styles.overlay}>
              <h1 style={styles.overlayTitle}>KRAMPUS SCOOP!</h1>
              <p style={styles.overlaySub}>
                Scoop up the naughty kids into Krampus&apos;s basket and drop them at his sleigh!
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
              <p style={styles.controlsHint}>
                MOVE: Arrow Keys / WASD / Click Snow &nbsp;•&nbsp; SCOOP: SPACE or Click Kid
              </p>
            </div>
          )}

          {phase === "gameover" && (
            <div style={styles.overlay}>
              <h2 style={styles.overlayTitle}>TIME&apos;S UP!</h2>
              <p style={styles.overlaySub}>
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
        </div>

        <footer style={styles.footer}>
          <div style={styles.controlsLegend}>
            <span>ARROWS / WASD: Run</span>
            <span>SPACE: Scoop!</span>
            <span>CLICK SNOW: Run &amp; Scoop</span>
          </div>
          <div style={styles.footerActions}>
            {phase === "playing" && (
              <>
                <button type="button" onClick={triggerScoop} style={styles.scoopBtn}>
                  SCOOP! (SPACE)
                </button>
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
    color: "#ff595e",
    fontSize: "14px",
    letterSpacing: "1px",
    textShadow: "2px 2px 0 #370617",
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
