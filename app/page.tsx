"use client";

import { useCallback, useEffect, useRef, useState } from "react";

type GameState = "ready" | "playing" | "paused" | "over";

const WORLD = { width: 420, height: 720, ground: 92 };
const BIRD = { x: 112, radius: 17, gravity: 0.34, flap: -6.2 };
const PIPE = { width: 68, gap: 166, speed: 2.65, spacing: 222 };

type Pipe = { x: number; gapY: number; passed: boolean };
type GameData = {
  birdY: number;
  velocity: number;
  pipes: Pipe[];
  score: number;
  state: GameState;
  frame: number;
};

function makeGame(state: GameState = "ready"): GameData {
  return {
    birdY: 315,
    velocity: 0,
    pipes: [],
    score: 0,
    state,
    frame: 0,
  };
}

function drawCloud(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
) {
  ctx.fillStyle = "rgba(255,255,255,.75)";
  ctx.beginPath();
  ctx.arc(x, y, 16 * scale, 0, Math.PI * 2);
  ctx.arc(x + 22 * scale, y - 9 * scale, 23 * scale, 0, Math.PI * 2);
  ctx.arc(x + 49 * scale, y, 18 * scale, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipe(
  ctx: CanvasRenderingContext2D,
  pipe: Pipe,
  canvasHeight: number,
) {
  const topHeight = pipe.gapY - PIPE.gap / 2;
  const bottomY = pipe.gapY + PIPE.gap / 2;
  const bottomHeight = canvasHeight - WORLD.ground - bottomY;
  const gradient = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE.width, 0);
  gradient.addColorStop(0, "#5bba3b");
  gradient.addColorStop(0.22, "#a8ea67");
  gradient.addColorStop(0.58, "#76cf46");
  gradient.addColorStop(1, "#2f852d");

  ctx.fillStyle = gradient;
  ctx.strokeStyle = "#245f25";
  ctx.lineWidth = 4;
  ctx.fillRect(pipe.x, 0, PIPE.width, topHeight);
  ctx.strokeRect(pipe.x, -4, PIPE.width, topHeight + 4);
  ctx.fillRect(pipe.x, bottomY, PIPE.width, bottomHeight + 4);
  ctx.strokeRect(pipe.x, bottomY, PIPE.width, bottomHeight + 4);

  ctx.fillStyle = gradient;
  ctx.fillRect(pipe.x - 7, topHeight - 31, PIPE.width + 14, 31);
  ctx.strokeRect(pipe.x - 7, topHeight - 31, PIPE.width + 14, 31);
  ctx.fillRect(pipe.x - 7, bottomY, PIPE.width + 14, 31);
  ctx.strokeRect(pipe.x - 7, bottomY, PIPE.width + 14, 31);

  ctx.fillStyle = "rgba(255,255,255,.24)";
  ctx.fillRect(pipe.x + 10, 0, 8, Math.max(0, topHeight - 32));
  ctx.fillRect(pipe.x + 10, bottomY + 32, 8, bottomHeight);
}

function drawBird(
  ctx: CanvasRenderingContext2D,
  y: number,
  velocity: number,
  frame: number,
) {
  ctx.save();
  ctx.translate(BIRD.x, y);
  ctx.rotate(Math.min(0.45, Math.max(-0.35, velocity * 0.055)));

  ctx.fillStyle = "#f19b2c";
  ctx.strokeStyle = "#5b321b";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(-2, 1, 22, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const wingY = Math.sin(frame * 0.45) * 4;
  ctx.fillStyle = "#ffd85e";
  ctx.beginPath();
  ctx.ellipse(-12, 7 + wingY, 11, 7, -0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#fff";
  ctx.beginPath();
  ctx.arc(9, -7, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#222";
  ctx.beginPath();
  ctx.arc(12, -6, 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#e95c42";
  ctx.beginPath();
  ctx.roundRect(13, 2, 17, 8, 3);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawScene(ctx: CanvasRenderingContext2D, game: GameData) {
  const { width, height } = WORLD;
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#73d7e8");
  sky.addColorStop(0.7, "#bce9dd");
  sky.addColorStop(1, "#eef4bf");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const drift = (game.frame * 0.12) % 520;
  drawCloud(ctx, 55 - drift, 118, 1);
  drawCloud(ctx, 320 - drift, 215, 0.72);
  drawCloud(ctx, 575 - drift, 145, 1.15);

  ctx.fillStyle = "#8bd49e";
  for (let i = -1; i < 7; i++) {
    const x = i * 94 - ((game.frame * 0.35) % 94);
    ctx.beginPath();
    ctx.moveTo(x, height - WORLD.ground);
    ctx.quadraticCurveTo(x + 44, height - 205, x + 94, height - WORLD.ground);
    ctx.fill();
  }

  game.pipes.forEach((pipe) => drawPipe(ctx, pipe, height));

  ctx.fillStyle = "#6fc45b";
  ctx.fillRect(0, height - WORLD.ground, width, 18);
  ctx.fillStyle = "#d6de71";
  ctx.fillRect(0, height - WORLD.ground + 18, width, WORLD.ground - 18);
  ctx.strokeStyle = "#447f40";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, height - WORLD.ground);
  ctx.lineTo(width, height - WORLD.ground);
  ctx.stroke();
  ctx.fillStyle = "rgba(117,142,55,.28)";
  const stripe = (game.frame * 2.65) % 28;
  for (let x = -28; x < width + 28; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x - stripe, height - WORLD.ground + 20);
    ctx.lineTo(x + 11 - stripe, height - WORLD.ground + 20);
    ctx.lineTo(x - 3 - stripe, height - WORLD.ground + 37);
    ctx.lineTo(x - 14 - stripe, height - WORLD.ground + 37);
    ctx.fill();
  }

  const hover =
    game.state === "ready" ? Math.sin(game.frame * 0.09) * 8 : 0;
  drawBird(ctx, game.birdY + hover, game.velocity, game.frame);
}

function beep(kind: "flap" | "score" | "hit") {
  const AudioCtx =
    window.AudioContext ||
    (
      window as typeof window & {
        webkitAudioContext?: typeof AudioContext;
      }
    ).webkitAudioContext;
  if (!AudioCtx) return;
  const audio = new AudioCtx();
  const oscillator = audio.createOscillator();
  const gain = audio.createGain();
  const values = {
    flap: [480, 0.055],
    score: [760, 0.09],
    hit: [120, 0.16],
  } as const;
  oscillator.type = kind === "hit" ? "sawtooth" : "sine";
  oscillator.frequency.value = values[kind][0];
  gain.gain.setValueAtTime(0.1, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audio.currentTime + values[kind][1],
  );
  oscillator.connect(gain);
  gain.connect(audio.destination);
  oscillator.start();
  oscillator.stop(audio.currentTime + values[kind][1]);
}

export default function Home() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameRef = useRef<GameData>(makeGame());
  const requestRef = useRef<number>(0);
  const soundRef = useRef(true);
  const [gameState, setGameState] = useState<GameState>("ready");
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [sound, setSound] = useState(true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
      navigator.serviceWorker.register(`${basePath}/sw.js`).catch(() => {
        // The game remains playable when service workers are unavailable.
      });
    }
    const savedBest = Number(localStorage.getItem("floopy-best") || 0);
    const timer = window.setTimeout(() => setBest(savedBest), 0);
    return () => window.clearTimeout(timer);
  }, []);

  const playSound = useCallback((kind: "flap" | "score" | "hit") => {
    if (soundRef.current) beep(kind);
  }, []);

  const endGame = useCallback(() => {
    const game = gameRef.current;
    if (game.state === "over") return;
    game.state = "over";
    setGameState("over");
    playSound("hit");
    setBest((oldBest) => {
      const nextBest = Math.max(oldBest, game.score);
      localStorage.setItem("floopy-best", String(nextBest));
      return nextBest;
    });
  }, [playSound]);

  const flap = useCallback(() => {
    const game = gameRef.current;
    if (game.state === "paused") return;
    if (game.state === "over") {
      gameRef.current = makeGame("playing");
      setScore(0);
      setGameState("playing");
    } else if (game.state === "ready") {
      game.state = "playing";
      setGameState("playing");
    }
    gameRef.current.velocity = BIRD.flap;
    playSound("flap");
  }, [playSound]);

  const togglePause = useCallback(() => {
    const game = gameRef.current;
    if (game.state !== "playing" && game.state !== "paused") return;
    game.state = game.state === "paused" ? "playing" : "paused";
    setGameState(game.state);
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.code === "Space" || event.code === "ArrowUp") {
        event.preventDefault();
        flap();
      }
      if (event.code === "KeyP" || event.code === "Escape") togglePause();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [flap, togglePause]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let lastTime = performance.now();

    const loop = (time: number) => {
      const game = gameRef.current;
      const delta = Math.min(2, (time - lastTime) / 16.667);
      lastTime = time;
      game.frame += delta;

      if (game.state === "playing") {
        game.velocity += BIRD.gravity * delta;
        game.birdY += game.velocity * delta;

        if (
          game.pipes.length === 0 ||
          game.pipes[game.pipes.length - 1].x < WORLD.width - PIPE.spacing
        ) {
          game.pipes.push({
            x: WORLD.width + 30,
            gapY: 175 + Math.random() * 245,
            passed: false,
          });
        }

        for (const pipe of game.pipes) {
          pipe.x -= PIPE.speed * delta;
          if (!pipe.passed && pipe.x + PIPE.width < BIRD.x) {
            pipe.passed = true;
            game.score += 1;
            setScore(game.score);
            playSound("score");
          }
          const horizontal =
            BIRD.x + BIRD.radius > pipe.x &&
            BIRD.x - BIRD.radius < pipe.x + PIPE.width;
          const vertical =
            game.birdY - BIRD.radius < pipe.gapY - PIPE.gap / 2 ||
            game.birdY + BIRD.radius > pipe.gapY + PIPE.gap / 2;
          if (horizontal && vertical) endGame();
        }
        game.pipes = game.pipes.filter((pipe) => pipe.x > -PIPE.width - 15);

        if (
          game.birdY + BIRD.radius >= WORLD.height - WORLD.ground ||
          game.birdY - BIRD.radius <= 0
        ) {
          game.birdY = Math.min(
            WORLD.height - WORLD.ground - BIRD.radius,
            Math.max(BIRD.radius, game.birdY),
          );
          endGame();
        }
      }

      drawScene(ctx, game);
      requestRef.current = requestAnimationFrame(loop);
    };
    requestRef.current = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(requestRef.current);
  }, [endGame, playSound]);

  const toggleSound = () => {
    const next = !soundRef.current;
    soundRef.current = next;
    setSound(next);
  };

  const medal =
    score >= 30 ? "PLATINUM" : score >= 20 ? "GOLD" : score >= 10 ? "SILVER" : "BRONZE";

  return (
    <main className="game-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <section className="game-panel" aria-label="Floopy Bird game">
        <header className="game-header">
          <div className="brand-block">
            <p className="eyebrow">SKYWARD STUDIOS PRESENTS</p>
            <h1>FLOOPY BIRD</h1>
          </div>
          <div className="header-actions">
            <button
              className="icon-button"
              onClick={toggleSound}
              aria-label={sound ? "Mute game sounds" : "Turn on game sounds"}
              title={sound ? "Sound on" : "Sound off"}
            >
              {sound ? "SOUND ON" : "SOUND OFF"}
            </button>
            <button
              className="icon-button"
              onClick={togglePause}
              disabled={gameState !== "playing" && gameState !== "paused"}
              aria-label={gameState === "paused" ? "Resume game" : "Pause game"}
            >
              {gameState === "paused" ? "RESUME" : "PAUSE"}
            </button>
          </div>
        </header>

        <div className="arcade-frame">
          <div className="canvas-wrap">
            <canvas
              ref={canvasRef}
              width={WORLD.width}
              height={WORLD.height}
              onPointerDown={flap}
              aria-label="Floopy Bird play area. Tap, click, or press space to flap."
            />
            <div className="score-display" aria-live="polite">
              {score}
            </div>

            {gameState === "ready" && (
              <div className="game-overlay intro-overlay">
                <div className="bird-mark">F</div>
                <h2>READY TO FLY?</h2>
                <p>Thread the gaps. Stay off the ground.</p>
                <button className="primary-button" onClick={flap}>
                  START FLAPPING
                </button>
                <span className="key-hint">SPACE · CLICK · TAP</span>
              </div>
            )}

            {gameState === "paused" && (
              <div className="game-overlay pause-overlay">
                <p className="small-label">FLIGHT SUSPENDED</p>
                <h2>PAUSED</h2>
                <button className="primary-button" onClick={togglePause}>
                  RESUME FLIGHT
                </button>
              </div>
            )}

            {gameState === "over" && (
              <div className="game-overlay over-overlay">
                <p className="small-label">FLIGHT COMPLETE</p>
                <h2>GAME OVER</h2>
                <div className="score-card">
                  <div>
                    <span>SCORE</span>
                    <strong>{score}</strong>
                  </div>
                  <div className="medal">
                    <span>{medal}</span>
                    <i aria-hidden="true" />
                  </div>
                  <div>
                    <span>BEST</span>
                    <strong>{Math.max(score, best)}</strong>
                  </div>
                </div>
                <button className="primary-button" onClick={flap}>
                  FLY AGAIN
                </button>
              </div>
            )}
          </div>
        </div>

        <footer className="game-footer">
          <div>
            <span className="status-dot" />
            <span>{gameState === "playing" ? "IN FLIGHT" : "ARCADE ONLINE"}</span>
          </div>
          <p>Best altitude: <strong>{best}</strong></p>
          <p className="desktop-tip">Press P to pause</p>
        </footer>
      </section>
    </main>
  );
}
