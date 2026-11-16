'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';

interface WelcomeHeroProps {
  name?: string;
  collegeName?: string;
  triggerKey?: number;
}

interface Particle {
  targetX: number;
  targetY: number;
  startX: number;
  startY: number;
  currentX: number;
  currentY: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  delay: number;
}

export default function WelcomeHero({
  name = 'Ananya',
  collegeName = 'Christ University',
  triggerKey = 0,
}: WelcomeHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textHeadingRef = useRef<HTMLHeadingElement>(null);
  const prefixSpanRef = useRef<HTMLSpanElement>(null);
  const nameSpanRef = useRef<HTMLSpanElement>(null);
  const emojiSpanRef = useRef<HTMLSpanElement>(null);

  const [textOpacity, setTextOpacity] = useState(0);
  const [emojiProgress, setEmojiProgress] = useState(0);
  const [isSettled, setIsSettled] = useState(false);

  const particlesRef = useRef<Particle[]>([]);
  const animFrameIdRef = useRef<number | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: -1000, y: -1000, active: false });

  // Quintic ease-out: 1 - (1 - t)^5
  const quinticEaseOut = (t: number) => 1 - Math.pow(1 - t, 5);

  const initAndRunAnimation = useCallback(() => {
    if (!containerRef.current || !canvasRef.current || !prefixSpanRef.current || !nameSpanRef.current) {
      return;
    }

    // Cancel any running animation
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset visual states
    setTextOpacity(0);
    setEmojiProgress(0);
    setIsSettled(false);

    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const rect = container.getBoundingClientRect();
    const width = rect.width;
    const height = Math.max(rect.height, 120);

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // Measure exact position of prefix and name spans
    const containerRect = container.getBoundingClientRect();
    const prefixRect = prefixSpanRef.current.getBoundingClientRect();
    const nameRect = nameSpanRef.current.getBoundingClientRect();

    const computedStyle = window.getComputedStyle(prefixSpanRef.current);
    const fontSize = parseFloat(computedStyle.fontSize) || 48;
    const font = `800 ${fontSize}px "Plus Jakarta Sans", -apple-system, sans-serif`;

    // Offscreen Canvas for Sampling
    const offscreen = document.createElement('canvas');
    offscreen.width = Math.round(width);
    offscreen.height = Math.round(height);
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    offCtx.clearRect(0, 0, width, height);
    offCtx.font = font;
    offCtx.textBaseline = 'middle';

    // Target baseline Y (centered in span height)
    const prefixBaselineY = prefixRect.top - containerRect.top + prefixRect.height / 2;
    const nameBaselineY = nameRect.top - containerRect.top + nameRect.height / 2;
    const prefixX = prefixRect.left - containerRect.left;
    const nameX = nameRect.left - containerRect.left;

    // Draw prefix text in pure red channel to distinguish from name in pure blue channel
    offCtx.fillStyle = 'rgb(255, 0, 0)';
    offCtx.fillText('Welcome back, ', prefixX, prefixBaselineY);

    offCtx.fillStyle = 'rgb(0, 0, 255)';
    offCtx.fillText(name, nameX, nameBaselineY);

    const imgData = offCtx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Collect candidate pixel positions
    const prefixPixels: { x: number; y: number }[] = [];
    const namePixels: { x: number; y: number }[] = [];

    const sampleStep = Math.max(1, Math.round(fontSize / 32));

    for (let y = 0; y < height; y += sampleStep) {
      for (let x = 0; x < width; x += sampleStep) {
        const index = (y * width + x) * 4;
        const alpha = data[index + 3];

        if (alpha > 120) {
          const r = data[index];
          const b = data[index + 2];

          if (r > 150) {
            prefixPixels.push({ x, y });
          } else if (b > 150) {
            namePixels.push({ x, y });
          }
        }
      }
    }

    // Allocate ~1,400 total particles proportional to text lengths
    const totalTargetCount = 1400;
    const totalAvailable = prefixPixels.length + namePixels.length;
    if (totalAvailable === 0) return;

    const prefixTargetCount = Math.round((prefixPixels.length / totalAvailable) * totalTargetCount);
    const nameTargetCount = totalTargetCount - prefixTargetCount;

    const particles: Particle[] = [];

    // Helper to sample array evenly
    const sampleArray = <T,>(arr: T[], count: number): T[] => {
      if (arr.length <= count) return arr;
      const result: T[] = [];
      const step = arr.length / count;
      for (let i = 0; i < count; i++) {
        const idx = Math.min(Math.floor(i * step), arr.length - 1);
        result.push(arr[idx]);
      }
      return result;
    };

    const sampledPrefix = sampleArray(prefixPixels, prefixTargetCount);
    const sampledName = sampleArray(namePixels, nameTargetCount);

    // Create prefix particles (#0F172A)
    for (const p of sampledPrefix) {
      const targetX = p.x + (Math.random() - 0.5) * 0.8;
      const targetY = p.y + (Math.random() - 0.5) * 0.8;

      // Soft radial cloud dispersion around text
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 260;
      const startX = targetX + Math.cos(angle) * distance;
      const startY = targetY + Math.sin(angle) * distance * 0.6;

      particles.push({
        targetX,
        targetY,
        startX,
        startY,
        currentX: startX,
        currentY: startY,
        vx: 0,
        vy: 0,
        radius: 1.1 + Math.random() * 1.1, // 1.1px to 2.2px
        color: '#0F172A',
        alpha: 0.75 + Math.random() * 0.25,
        delay: Math.random() * 0.12, // subtle organic timing delay
      });
    }

    // Create name particles (#3B5BFD / #60A5FA)
    for (const p of sampledName) {
      const targetX = p.x + (Math.random() - 0.5) * 0.8;
      const targetY = p.y + (Math.random() - 0.5) * 0.8;

      const angle = Math.random() * Math.PI * 2;
      const distance = 90 + Math.random() * 280;
      const startX = targetX + Math.cos(angle) * distance;
      const startY = targetY + Math.sin(angle) * distance * 0.6;

      // 80% primary electric blue (#3B5BFD), 20% luminous sky highlight (#60A5FA)
      const color = Math.random() < 0.8 ? '#3B5BFD' : '#60A5FA';

      particles.push({
        targetX,
        targetY,
        startX,
        startY,
        currentX: startX,
        currentY: startY,
        vx: 0,
        vy: 0,
        radius: 1.15 + Math.random() * 1.05,
        color,
        alpha: 0.85 + Math.random() * 0.15,
        delay: Math.random() * 0.12,
      });
    }

    particlesRef.current = particles;

    const TOTAL_DURATION = 3200; // 3.2 seconds total
    const CROSSFADE_START = 0.72; // 72% progress
    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const rawProgress = Math.min(elapsed / TOTAL_DURATION, 1);

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      // Canvas Fade-out between 72% and 100%
      let canvasAlpha = 1;
      if (rawProgress >= CROSSFADE_START) {
        const fadeProgress = (rawProgress - CROSSFADE_START) / (1 - CROSSFADE_START);
        canvasAlpha = Math.max(0, 1 - fadeProgress);
        // Fade in real DOM text
        setTextOpacity(fadeProgress);
      } else {
        setTextOpacity(0);
      }

      // Pop in waving emoji towards the end (85% - 100%)
      if (rawProgress >= 0.85) {
        const ep = (rawProgress - 0.85) / 0.15;
        setEmojiProgress(Math.min(1, ep));
      } else {
        setEmojiProgress(0);
      }

      if (rawProgress >= 1) {
        setIsSettled(true);
        setTextOpacity(1);
      }

      // Render Particles if canvas is still visible
      if (canvasAlpha > 0.001) {
        ctx.globalAlpha = canvasAlpha;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          // Compute individual normalized time with organic delay
          const t = Math.max(0, Math.min(1, (rawProgress - p.delay) / (1 - p.delay)));
          const eased = quinticEaseOut(t);

          // Base glide interpolation
          let posX = p.startX + (p.targetX - p.startX) * eased;
          let posY = p.startY + (p.targetY - p.startY) * eased;

          // Subtle cursor magnetic repulsion when cursor moves nearby
          if (mouseRef.current.active && rawProgress > 0.5) {
            const dx = posX - mouseRef.current.x;
            const dy = posY - mouseRef.current.y;
            const dist = Math.hypot(dx, dy);
            const repelRadius = 75;

            if (dist < repelRadius && dist > 0.1) {
              const force = (1 - dist / repelRadius) * 14 * (rawProgress);
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          // Damping for magnetic velocity
          p.vx *= 0.84;
          p.vy *= 0.84;

          posX += p.vx;
          posY += p.vy;

          p.currentX = posX;
          p.currentY = posY;

          // Draw ultra-fine ink particle
          ctx.beginPath();
          ctx.arc(posX, posY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }

      ctx.restore();

      // Continue animation loop until complete, or keep gentle cursor interaction
      if (rawProgress < 1 || (canvasAlpha > 0.01)) {
        animFrameIdRef.current = requestAnimationFrame(animate);
      } else {
        // Clear canvas completely once settled so 100% solid HTML text shines razor-sharp
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animFrameIdRef.current = requestAnimationFrame(animate);
  }, [name]);

  // Run on mount, on triggerKey changes, and when fonts are confirmed ready
  useEffect(() => {
    let active = true;

    if (document.fonts) {
      document.fonts.ready.then(() => {
        if (active) {
          // Allow DOM to paint initial text bounds
          requestAnimationFrame(() => {
            initAndRunAnimation();
          });
        }
      });
    } else {
      initAndRunAnimation();
    }

    const handleResize = () => {
      initAndRunAnimation();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      active = false;
      window.removeEventListener('resize', handleResize);
      if (animFrameIdRef.current) {
        cancelAnimationFrame(animFrameIdRef.current);
      }
    };
  }, [initAndRunAnimation, triggerKey]);

  // Cursor Magnetic Repulsion Handler
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      active: true,
    };
  };

  const handleMouseLeave = () => {
    mouseRef.current.active = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative w-full max-w-4xl mx-auto py-12 sm:py-20 flex flex-col items-center justify-center text-center select-none"
    >
      {/* Soft Ambient Radial Light Halo */}
      <div className="absolute w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-[#3B5BFD]/15 via-lavenderBrand-200/30 to-transparent blur-3xl pointer-events-none animate-glow -z-10" />

      {/* Collegiate Society Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-skyBrand-100 text-xs font-bold text-navyText shadow-xs mb-4">
        <span className="w-2 h-2 rounded-full bg-[#3B5BFD] animate-pulse" />
        <span className="text-[#0F172A] font-extrabold">{collegeName}</span>
        <span className="text-skyBrand-300">•</span>
        <span className="text-navyText-500 font-medium">Campus Habitat</span>
      </div>

      {/* Main Headline Container with Overlay Canvas */}
      <div className="relative inline-block px-4 py-2">
        {/* Real DOM Razor-Sharp 100% Solid HTML/CSS Text */}
        <h1
          ref={textHeadingRef}
          style={{
            opacity: textOpacity,
            fontFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
            letterSpacing: '-0.035em',
            transition: isSettled ? 'opacity 0.2s ease' : 'none',
          }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight select-text flex items-center justify-center gap-2.5 sm:gap-3 flex-wrap cursor-default"
        >
          <span
            ref={prefixSpanRef}
            style={{ color: '#0F172A' }}
            className="inline-block transition-transform duration-200 hover:scale-[1.01]"
          >
            Welcome back,{' '}
          </span>

          <span
            ref={nameSpanRef}
            style={{ color: '#3B5BFD' }}
            className="inline-block font-extrabold transition-transform duration-200 hover:scale-[1.02]"
          >
            {name}
          </span>

          {/* Crisp Waving Hand Emoji - Gently Fades & Pops in at the end */}
          <span
            ref={emojiSpanRef}
            style={{
              opacity: emojiProgress,
              transform: `scale(${0.5 + emojiProgress * 0.5})`,
              transition: isSettled ? 'transform 0.2s ease' : 'none',
            }}
            className="inline-block origin-[75%_75%] animate-wave text-3xl sm:text-5xl lg:text-6xl ml-1 select-none"
            role="img"
            aria-label="waving hand"
          >
            👋
          </span>
        </h1>

        {/* HTML5 Canvas Particle Overlay */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 pointer-events-none z-20"
        />
      </div>

      {/* Sleek Subtitle */}
      <p
        style={{
          opacity: Math.max(0, (textOpacity - 0.2) / 0.8),
          transition: 'opacity 0.4s ease',
        }}
        className="text-xs sm:text-sm text-navyText-500 font-medium mt-4 max-w-md"
      >
        Your personalized student residence and campus workspace are synchronized.
      </p>
    </div>
  );
}
