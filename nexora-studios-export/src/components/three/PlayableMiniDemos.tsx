import React, { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Play, RotateCcw, Trophy } from 'lucide-react';
import * as THREE from 'three';
import { Button } from '../common/Button';

// ---------------- 2D HTML5 PLAYABLE GAME: NEON PULSE RUNNER ----------------
export const NeonPulseMiniGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [running, setRunning] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState<number>(() =>
    Number(localStorage.getItem('nx_neon_pulse_best') || 0)
  );

  const stateRef = useRef({
    playerY: 180,
    velY: 0,
    grounded: true,
    obstacles: [] as { x: number; w: number; h: number }[],
    particles: [] as { x: number; y: number; vx: number; vy: number; life: number }[],
    speed: 260,
    spawnTimer: 0,
    scoreAcc: 0,
  });

  const triggerJump = () => {
    const s = stateRef.current;
    if (!running) return;
    if (s.grounded) {
      s.velY = -440;
      s.grounded = false;
      for (let i = 0; i < 8; i++) {
        s.particles.push({
          x: 78,
          y: 205,
          vx: -Math.random() * 120 - 40,
          vy: (Math.random() - 0.5) * 90,
          life: 0.4,
        });
      }
    }
  };

  const startGame = () => {
    stateRef.current = {
      playerY: 180,
      velY: 0,
      grounded: true,
      obstacles: [],
      particles: [],
      speed: 270,
      spawnTimer: 0.7,
      scoreAcc: 0,
    };
    setScore(0);
    setGameOver(false);
    setRunning(true);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        if (running) {
          e.preventDefault();
          triggerJump();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let last = performance.now();

    const drawStaticFrame = () => {
      ctx.fillStyle = '#070913';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.25)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 212);
      ctx.lineTo(canvas.width, 212);
      ctx.stroke();

      // Player cube
      ctx.fillStyle = '#00D4FF';
      ctx.fillRect(68, 180, 28, 32);
    };

    if (!running) {
      drawStaticFrame();
      return;
    }

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const s = stateRef.current;

      // Update physics
      s.velY += 1250 * dt;
      s.playerY += s.velY * dt;
      if (s.playerY >= 180) {
        s.playerY = 180;
        s.velY = 0;
        s.grounded = true;
      }

      s.speed = Math.min(480, s.speed + dt * 7);
      s.spawnTimer -= dt;
      if (s.spawnTimer <= 0) {
        const h = 24 + Math.random() * 26;
        s.obstacles.push({ x: canvas.width + 20, w: 22, h });
        s.spawnTimer = 0.85 + Math.random() * 0.75;
      }

      s.obstacles.forEach((o) => {
        o.x -= s.speed * dt;
      });
      s.obstacles = s.obstacles.filter((o) => o.x > -40);

      s.particles.forEach((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= dt;
      });
      s.particles = s.particles.filter((p) => p.life > 0);

      s.scoreAcc += dt * 25;
      const currentScore = Math.floor(s.scoreAcc);
      setScore(currentScore);

      // Collision check
      const px = 68;
      const py = s.playerY;
      const pw = 28;
      const ph = 32;
      for (const o of s.obstacles) {
        const oy = 212 - o.h;
        if (px < o.x + o.w && px + pw > o.x && py < 212 && py + ph > oy) {
          setRunning(false);
          setGameOver(true);
          if (currentScore > highScore) {
            setHighScore(currentScore);
            localStorage.setItem('nx_neon_pulse_best', String(currentScore));
          }
          return;
        }
      }

      // Render
      ctx.fillStyle = '#070913';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Parallax Grid Lines
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.14)';
      ctx.lineWidth = 1;
      for (let x = ((now * 0.12) % 40) * -1; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, 212);
        ctx.stroke();
      }

      // Ground Neon Line
      ctx.strokeStyle = '#00D4FF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 212);
      ctx.lineTo(canvas.width, 212);
      ctx.stroke();

      // Particles
      s.particles.forEach((p) => {
        ctx.fillStyle = `rgba(0, 212, 255, ${Math.max(0, p.life * 2)})`;
        ctx.fillRect(p.x, p.y, 4, 4);
      });

      // Player
      ctx.shadowColor = '#00D4FF';
      ctx.shadowBlur = 14;
      ctx.fillStyle = '#00D4FF';
      ctx.fillRect(px, py, pw, ph);
      ctx.shadowBlur = 0;

      // Obstacles
      ctx.fillStyle = '#A855F7';
      ctx.shadowColor = '#A855F7';
      ctx.shadowBlur = 12;
      s.obstacles.forEach((o) => {
        ctx.fillRect(o.x, 212 - o.h, o.w, o.h);
      });
      ctx.shadowBlur = 0;

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [running, highScore]);

  return (
    <div className="nx-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-cyan-400">
            Playable 2D Browser Prototype
          </span>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Neon Pulse Runner
          </h3>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-slate-600 dark:text-slate-300">
            SCORE: <strong className="text-cyan-400">{score}</strong>
          </span>
          <span className="inline-flex items-center gap-1 text-amber-400">
            <Trophy className="w-3.5 h-3.5" /> BEST: {highScore}
          </span>
        </div>
      </div>

      <div className="relative rounded-2xl overflow-hidden border border-purple-500/30 bg-[#070913]">
        <canvas
          ref={canvasRef}
          width={680}
          height={250}
          onClick={triggerJump}
          className="w-full h-56 sm:h-64 cursor-pointer block"
        />
        {!running && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-4 text-center">
            {gameOver ? (
              <p className="font-display font-bold text-xl text-rose-400">
                Collision Detected · Score {score}
              </p>
            ) : (
              <p className="font-display font-semibold text-base text-white">
                Press Space / Up Arrow or Tap Canvas to Jump
              </p>
            )}
            <Button onClick={startGame} icon={gameOver ? <RotateCcw className="w-4 h-4" /> : <Play className="w-4 h-4" />}>
              {gameOver ? 'Play Again' : 'Launch 2D Demo'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

// ---------------- 3D WEBGL PLAYABLE GAME: ORBITAL NEXUS TARGETS ----------------
const TargetOrb: React.FC<{
  position: [number, number, number];
  onHit: () => void;
}> = ({ position, onHit }) => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 2;
      ref.current.rotation.x = state.clock.getElapsedTime() * 1.3;
    }
  });
  return (
    <mesh ref={ref} position={position} onClick={onHit}>
      <octahedronGeometry args={[0.45, 0]} />
      <meshStandardMaterial
        color="#00D4FF"
        emissive="#8B5CF6"
        emissiveIntensity={1.2}
        metalness={0.5}
        roughness={0.2}
      />
    </mesh>
  );
};

export const OrbitalNexusMiniGame: React.FC = () => {
  const [active, setActive] = useState(false);
  const [hits, setHits] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [targetPos, setTargetPos] = useState<[number, number, number]>([0, 0, 0]);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [active]);

  const startRound = () => {
    setHits(0);
    setTimeLeft(20);
    setTargetPos([0, 0.2, 0]);
    setActive(true);
  };

  const handleHit = () => {
    if (!active) return;
    setHits((h) => h + 1);
    setTargetPos([
      (Math.random() - 0.5) * 4.2,
      (Math.random() - 0.5) * 2.2,
      (Math.random() - 0.5) * 1.5,
    ]);
  };

  return (
    <div className="nx-card p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-purple-400">
            Playable 3D WebGL Prototype
          </span>
          <h3 className="font-display font-bold text-lg text-slate-900 dark:text-white">
            Orbital Nexus Aim Trainer
          </h3>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono">
          <span className="text-cyan-400">HITS: {hits}</span>
          <span className="text-purple-400">TIME: {timeLeft}s</span>
        </div>
      </div>

      <div className="relative h-64 rounded-2xl overflow-hidden border border-cyan-500/25 bg-[#070913]">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <ambientLight intensity={0.6} />
          <pointLight position={[4, 4, 4]} intensity={2} color="#00D4FF" />
          <pointLight position={[-4, -3, 2]} intensity={1.8} color="#A855F7" />
          {active && <TargetOrb position={targetPos} onHit={handleHit} />}
        </Canvas>
        {!active && (
          <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center gap-3 p-4 text-center">
            <p className="text-sm text-slate-200">
              {timeLeft === 0
                ? `Round Complete! You tagged ${hits} Orbital Cores in 20 seconds.`
                : 'Click as many 3D Orbital Energy Cores as possible in 20 seconds.'}
            </p>
            <Button onClick={startRound} icon={<Play className="w-4 h-4" />}>
              {timeLeft === 0 ? 'Play Again' : 'Start 3D Aim Demo'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};
