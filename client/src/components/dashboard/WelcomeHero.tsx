'use client';

import React, { useEffect, useRef, useCallback } from 'react';

interface WelcomeHeroProps {
  name?: string;
  collegeName?: string;
  triggerKey?: number;
  onAnimationComplete?: () => void;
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
  name = 'Aniruddh',
  collegeName = 'Christ University',
  triggerKey = 0,
  onAnimationComplete,
}: WelcomeHeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const textHeadingRef = useRef<HTMLHeadingElement>(null);
  const prefixSpanRef = useRef<HTMLSpanElement>(null);
  const nameSpanRef = useRef<HTMLSpanElement>(null);
  const emojiSpanRef = useRef<HTMLSpanElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);

  const particlesRef = useRef<Particle[]>([]);
  const animFrameIdRef = useRef<number | null>(null);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({ x: -1000, y: -1000, active: false });
  const isSettledRef = useRef<boolean>(false);

  // Smooth Quintic ease-out curve: 1 - (1 - t)^5
  const quinticEaseOut = (t: number) => 1 - Math.pow(1 - t, 5);

  const initAndRunAnimation = useCallback(() => {
    if (
      !containerRef.current ||
      !canvasRef.current ||
      !prefixSpanRef.current ||
      !nameSpanRef.current ||
      !textHeadingRef.current
    ) {
      return;
    }

    // Cancel any currently running loop
    if (animFrameIdRef.current) {
      cancelAnimationFrame(animFrameIdRef.current);
      animFrameIdRef.current = null;
    }

    const container = containerRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    isSettledRef.current = false;

    // Initially hide the real DOM text & emoji so only ink particles are visible
    if (textHeadingRef.current) {
      textHeadingRef.current.style.opacity = '0';
    }
    if (emojiSpanRef.current) {
      emojiSpanRef.current.style.opacity = '0';
      emojiSpanRef.current.style.transform = 'scale(0.3)';
    }
    if (subtitleRef.current) {
      subtitleRef.current.style.opacity = '0';
    }

    const dpr = Math.max(window.devicePixelRatio || 1, 2);
    const containerRect = container.getBoundingClientRect();
    const width = Math.round(containerRect.width);
    const height = Math.round(containerRect.height);

    if (width === 0 || height === 0) return;

    // Canvas covers the ENTIRE containerRef with exact 1:1 coordinate matching
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    // Measure exact screen locations of prefix and name spans relative to containerRef
    const prefixRect = prefixSpanRef.current.getBoundingClientRect();
    const nameRect = nameSpanRef.current.getBoundingClientRect();

    const computedStyle = window.getComputedStyle(prefixSpanRef.current);
    const fontSize = parseFloat(computedStyle.fontSize) || 56;
    const fontWeight = computedStyle.fontWeight || '800';
    const fontFamily = computedStyle.fontFamily || '"Plus Jakarta Sans", -apple-system, sans-serif';
    const letterSpacing = computedStyle.letterSpacing || '-0.035em';
    const font = `${fontWeight} ${fontSize}px ${fontFamily}`;

    // Offscreen Canvas for Sampling typography pixels
    const offscreen = document.createElement('canvas');
    offscreen.width = width;
    offscreen.height = height;
    const offCtx = offscreen.getContext('2d', { willReadFrequently: true });
    if (!offCtx) return;

    offCtx.clearRect(0, 0, width, height);
    offCtx.font = font;
    if ('letterSpacing' in offCtx) {
      (offCtx as any).letterSpacing = letterSpacing;
    }
    offCtx.textBaseline = 'middle';

    // Target baseline Y (centered within each span's vertical box)
    const prefixBaselineY = prefixRect.top - containerRect.top + prefixRect.height / 2;
    const nameBaselineY = nameRect.top - containerRect.top + nameRect.height / 2;
    const prefixX = prefixRect.left - containerRect.left;
    const nameX = nameRect.left - containerRect.left;

    // Draw prefix text in pure red (R=255, G=0, B=0)
    offCtx.fillStyle = 'rgb(255, 0, 0)';
    offCtx.fillText('Welcome back,', prefixX, prefixBaselineY);

    // Draw name text in pure blue (R=0, G=0, B=255)
    offCtx.fillStyle = 'rgb(0, 0, 255)';
    offCtx.fillText(name, nameX, nameBaselineY);

    const imgData = offCtx.getImageData(0, 0, width, height);
    const data = imgData.data;

    // Sample candidate pixel positions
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

    const totalTargetCount = 1400;
    const totalAvailable = prefixPixels.length + namePixels.length;
    if (totalAvailable === 0) return;

    const prefixTargetCount = Math.round((prefixPixels.length / totalAvailable) * totalTargetCount);
    const nameTargetCount = totalTargetCount - prefixTargetCount;

    const particles: Particle[] = [];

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

    // Create prefix ink particles (#0F172A)
    for (const p of sampledPrefix) {
      const targetX = p.x + (Math.random() - 0.5) * 0.6;
      const targetY = p.y + (Math.random() - 0.5) * 0.6;

      // Soft radial cloud dispersion around text
      const angle = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * 260;
      const startX = targetX + Math.cos(angle) * distance;
      const startY = targetY + Math.sin(angle) * distance * 0.55;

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
        alpha: 0.8 + Math.random() * 0.2,
        delay: Math.random() * 0.12,
      });
    }

    // Create name ink particles (#3B5BFD / #60A5FA)
    for (const p of sampledName) {
      const targetX = p.x + (Math.random() - 0.5) * 0.6;
      const targetY = p.y + (Math.random() - 0.5) * 0.6;

      const angle = Math.random() * Math.PI * 2;
      const distance = 90 + Math.random() * 280;
      const startX = targetX + Math.cos(angle) * distance;
      const startY = targetY + Math.sin(angle) * distance * 0.55;

      const color = Math.random() < 0.82 ? '#3B5BFD' : '#60A5FA';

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

    const TOTAL_DURATION = 3200; // Slow ~3.2s total
    const CROSSFADE_START = 0.72; // 72% progress
    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const rawProgress = Math.min(elapsed / TOTAL_DURATION, 1);

      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.scale(dpr, dpr);

      // Between 72% and 100%, smoothly cross-fade canvas particles out & DOM text in
      let canvasAlpha = 1;
      if (rawProgress >= CROSSFADE_START) {
        const fade = (rawProgress - CROSSFADE_START) / (1 - CROSSFADE_START);
        canvasAlpha = Math.max(0, 1 - fade);
        if (textHeadingRef.current) {
          textHeadingRef.current.style.opacity = String(fade);
        }
        if (subtitleRef.current) {
          subtitleRef.current.style.opacity = String(Math.max(0, (fade - 0.2) / 0.8));
        }
      } else {
        if (textHeadingRef.current) {
          textHeadingRef.current.style.opacity = '0';
        }
        if (subtitleRef.current) {
          subtitleRef.current.style.opacity = '0';
        }
      }

      // Pop in waving hand emoji towards the end (85% to 100%)
      if (rawProgress >= 0.85) {
        const ep = (rawProgress - 0.85) / 0.15;
        if (emojiSpanRef.current) {
          emojiSpanRef.current.style.opacity = String(ep);
          emojiSpanRef.current.style.transform = `scale(${0.4 + ep * 0.6})`;
        }
      }

      if (rawProgress >= 1) {
        if (!isSettledRef.current) {
          isSettledRef.current = true;
          onAnimationComplete?.();
        }
        if (textHeadingRef.current) {
          textHeadingRef.current.style.opacity = '1';
        }
        if (emojiSpanRef.current) {
          emojiSpanRef.current.style.opacity = '1';
          emojiSpanRef.current.style.transform = 'scale(1)';
        }
        if (subtitleRef.current) {
          subtitleRef.current.style.opacity = '1';
        }
      }

      // Draw ink dust particles
      if (canvasAlpha > 0.005) {
        ctx.globalAlpha = canvasAlpha;

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          const t = Math.max(0, Math.min(1, (rawProgress - p.delay) / (1 - p.delay)));
          const eased = quinticEaseOut(t);

          let posX = p.startX + (p.targetX - p.startX) * eased;
          let posY = p.startY + (p.targetY - p.startY) * eased;

          // Subtle cursor magnetic repulsion when cursor moves nearby
          if (mouseRef.current.active && rawProgress > 0.4) {
            const dx = posX - mouseRef.current.x;
            const dy = posY - mouseRef.current.y;
            const dist = Math.hypot(dx, dy);
            const repelRadius = 80;

            if (dist < repelRadius && dist > 0.1) {
              const force = (1 - dist / repelRadius) * 12 * rawProgress;
              p.vx += (dx / dist) * force;
              p.vy += (dy / dist) * force;
            }
          }

          p.vx *= 0.84;
          p.vy *= 0.84;

          posX += p.vx;
          posY += p.vy;

          p.currentX = posX;
          p.currentY = posY;

          ctx.beginPath();
          ctx.arc(posX, posY, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }

      ctx.restore();

      // Keep running until finished or when settled
      if (rawProgress < 1 || canvasAlpha > 0.01) {
        animFrameIdRef.current = requestAnimationFrame(animate);
      } else {
        // Clear canvas completely once settled so 100% solid, razor-sharp HTML text is active
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    };

    animFrameIdRef.current = requestAnimationFrame(animate);
  }, [name]);

  // Run on mount, triggerKey, and when fonts are confirmed ready
  useEffect(() => {
    let isCancelled = false;

    const start = () => {
      if (isCancelled) return;
      // Allow DOM to layout spans
      requestAnimationFrame(() => {
        if (isCancelled) return;
        initAndRunAnimation();
      });
    };

    if (document.fonts && document.fonts.status !== 'loaded') {
      document.fonts.ready.then(start);
    } else {
      start();
    }

    const handleResize = () => {
      start();
    };

    window.addEventListener('resize', handleResize);

    return () => {
      isCancelled = true;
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
      className="relative w-full max-w-4xl mx-auto py-16 sm:py-24 flex flex-col items-center justify-center text-center select-none"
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

      {/* Main Headline Container */}
      <div className="relative inline-block px-2">
        {/* Real DOM Razor-Sharp 100% Solid HTML/CSS Text (Opacity starts at 0, smoothly cross-fades in at 72-100%) */}
        <h1
          ref={textHeadingRef}
          style={{
            opacity: 0,
            fontFamily: '"Plus Jakarta Sans", -apple-system, sans-serif',
            letterSpacing: '-0.035em',
            color: '#0F172A',
          }}
          className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight select-text flex items-center justify-center gap-2.5 sm:gap-3.5 flex-wrap cursor-default leading-none"
        >
          <span
            ref={prefixSpanRef}
            style={{ color: '#0F172A' }}
            className="inline-block transition-transform duration-200 hover:scale-[1.01]"
          >
            Welcome back,
          </span>

          <span
            ref={nameSpanRef}
            style={{ color: '#3B5BFD' }}
            className="inline-block font-extrabold transition-transform duration-200 hover:scale-[1.02]"
          >
            {name}
          </span>

          {/* Crisp Waving Hand Emoji - Gently Fades & Pops in at 85-100% */}
          <span
            ref={emojiSpanRef}
            style={{
              opacity: 0,
              transform: 'scale(0.3)',
            }}
            className="inline-block origin-[75%_75%] animate-wave text-3xl sm:text-5xl lg:text-6xl ml-1 select-none"
            role="img"
            aria-label="waving hand"
          >
            👋
          </span>
        </h1>
      </div>

      {/* Sleek Subtitle */}
      <p
        ref={subtitleRef}
        style={{
          opacity: 0,
        }}
        className="text-xs sm:text-sm text-navyText-500 font-medium mt-4 max-w-md"
      >
        Your personalized student residence and campus workspace are synchronized.
      </p>

      {/* HTML5 Canvas Particle Overlay covering the EXACT entire container */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full pointer-events-none z-20"
      />
    </div>
  );
}
