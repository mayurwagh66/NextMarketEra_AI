'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  duration: number;
  delay: number;
}

function generateParticles(count: number): Particle[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 4 + 1,
    duration: Math.random() * 3 + 2,
    delay: Math.random() * 2,
  }));
}

export default function IntroAnimation({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState(0); // 0: loader, 1: activation, 2: reveal
  const [progress, setProgress] = useState(0);
  const [particles] = useState<Particle[]>(() => generateParticles(40));

  const handleComplete = useCallback(() => {
    onComplete();
  }, [onComplete]);

  useEffect(() => {
    // Phase 0: Loader (0-2s)
    const phase1Timer = setTimeout(() => setPhase(1), 2200);
    // Phase 1: AI Activation (2-4s)
    const phase2Timer = setTimeout(() => setPhase(2), 4200);
    // Phase 2: Complete reveal (4-5s)
    const completeTimer = setTimeout(() => handleComplete(), 5500);

    return () => {
      clearTimeout(phase1Timer);
      clearTimeout(phase2Timer);
      clearTimeout(completeTimer);
    };
  }, [handleComplete]);

  // Progress bar animation
  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (phase === 0) return Math.min(prev + 1.2, 45);
        if (phase === 1) return Math.min(prev + 2, 90);
        return Math.min(prev + 5, 100);
      });
    }, 50);
    return () => clearInterval(interval);
  }, [phase]);

  const statusTexts = [
    'Initializing AI Engine...',
    'Analyzing Market Trends...',
    'Ready to Launch!'
  ];

  return (
    <AnimatePresence>
      {phase < 3 && (
        <motion.div
          className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden"
          exit={{ opacity: 0, scale: 1.1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          style={{
            background: 'linear-gradient(135deg, #0a0118 0%, #0d1033 25%, #1a0a2e 50%, #0d1033 75%, #0a0118 100%)',
          }}
        >
          {/* Animated gradient background */}
          <motion.div
            className="absolute inset-0"
            animate={{
              background: [
                'radial-gradient(ellipse at 30% 50%, rgba(88, 28, 135, 0.3) 0%, transparent 70%)',
                'radial-gradient(ellipse at 70% 50%, rgba(37, 99, 235, 0.3) 0%, transparent 70%)',
                'radial-gradient(ellipse at 30% 50%, rgba(88, 28, 135, 0.3) 0%, transparent 70%)',
              ],
            }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Grid lines */}
          <div
            className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage:
                'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '60px 60px',
            }}
          />

          {/* Floating particles */}
          {phase >= 1 && particles.map((p) => (
            <motion.div
              key={p.id}
              className="absolute rounded-full"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: p.size,
                height: p.size,
                background: p.id % 3 === 0
                  ? 'rgba(96, 165, 250, 0.8)'
                  : p.id % 3 === 1
                  ? 'rgba(168, 85, 247, 0.8)'
                  : 'rgba(236, 72, 153, 0.6)',
                boxShadow: `0 0 ${p.size * 3}px ${p.id % 2 === 0 ? 'rgba(96,165,250,0.4)' : 'rgba(168,85,247,0.4)'}`,
              }}
              initial={{ opacity: 0, scale: 0 }}
              animate={{
                opacity: [0, 1, 0.6, 1, 0],
                scale: [0, 1.5, 1, 1.5, 0],
                x: [0, (Math.random() - 0.5) * 200, (Math.random() - 0.5) * 300],
                y: [0, (Math.random() - 0.5) * 200, (Math.random() - 0.5) * 300],
              }}
              transition={{
                duration: p.duration,
                delay: p.delay * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
          ))}

          {/* Light streaks */}
          {phase >= 1 && (
            <>
              <motion.div
                className="absolute h-[1px] bg-gradient-to-r from-transparent via-blue-400/60 to-transparent"
                style={{ width: '40%', top: '30%', left: '10%' }}
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: [0, 1, 0], scaleX: [0, 1, 0], x: ['0%', '100%'] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.5 }}
              />
              <motion.div
                className="absolute h-[1px] bg-gradient-to-r from-transparent via-purple-400/60 to-transparent"
                style={{ width: '30%', top: '65%', right: '10%' }}
                initial={{ opacity: 0, scaleX: 0 }}
                animate={{ opacity: [0, 1, 0], scaleX: [0, 1, 0], x: ['0%', '-100%'] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
              />
              <motion.div
                className="absolute w-[1px] bg-gradient-to-b from-transparent via-cyan-400/40 to-transparent"
                style={{ height: '25%', left: '25%', top: '20%' }}
                initial={{ opacity: 0, scaleY: 0 }}
                animate={{ opacity: [0, 1, 0], scaleY: [0, 1, 0], y: ['0%', '100%'] }}
                transition={{ duration: 1.8, repeat: Infinity, delay: 0.3 }}
              />
            </>
          )}

          {/* Orbital rings */}
          <motion.div
            className="absolute w-[300px] h-[300px] md:w-[400px] md:h-[400px] rounded-full border border-blue-500/10"
            animate={{ rotate: 360 }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
          >
            <motion.div
              className="absolute -top-1 left-1/2 w-2 h-2 rounded-full bg-blue-400"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ boxShadow: '0 0 10px rgba(96,165,250,0.8)' }}
            />
          </motion.div>
          <motion.div
            className="absolute w-[220px] h-[220px] md:w-[300px] md:h-[300px] rounded-full border border-purple-500/10"
            animate={{ rotate: -360 }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
          >
            <motion.div
              className="absolute -bottom-1 left-1/2 w-2 h-2 rounded-full bg-purple-400"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ boxShadow: '0 0 10px rgba(168,85,247,0.8)' }}
            />
          </motion.div>

          {/* Center content */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Logo container with glow */}
            <motion.div
              className="relative mb-8"
              initial={{ scale: 0, opacity: 0, rotate: -180 }}
              animate={{
                scale: phase === 2 ? 1.1 : 1,
                opacity: 1,
                rotate: 0,
              }}
              transition={{
                scale: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                opacity: { duration: 0.8 },
                rotate: { duration: 1.2, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              {/* Pulsing glow behind logo */}
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={{
                  boxShadow: [
                    '0 0 40px rgba(96,165,250,0.3), 0 0 80px rgba(168,85,247,0.2)',
                    '0 0 60px rgba(96,165,250,0.5), 0 0 120px rgba(168,85,247,0.3)',
                    '0 0 40px rgba(96,165,250,0.3), 0 0 80px rgba(168,85,247,0.2)',
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              />

              {/* Logo image */}
              <motion.div
                className="w-24 h-24 md:w-32 md:h-32 rounded-3xl overflow-hidden relative"
                style={{
                  background: 'linear-gradient(135deg, rgba(59,130,246,0.2), rgba(168,85,247,0.2))',
                  border: '1px solid rgba(255,255,255,0.15)',
                  backdropFilter: 'blur(20px)',
                }}
              >
                <img
                  src="/ai_logo.png"
                  alt="NextMarketEra AI"
                  className="w-full h-full object-cover"
                />
                {/* Shine sweep */}
                <motion.div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.15) 45%, rgba(255,255,255,0.05) 55%, transparent 60%)',
                  }}
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
                />
              </motion.div>
            </motion.div>

            {/* Brand name */}
            <motion.div
              className="mb-3"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <h1 className="text-3xl md:text-5xl font-bold tracking-tight">
                <span
                  style={{
                    background: 'linear-gradient(135deg, #60a5fa, #a855f7, #ec4899)',
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    color: 'transparent',
                  }}
                >
                  NextMarketEra
                </span>
                <span className="text-white/90 ml-2 font-light">AI</span>
              </h1>
            </motion.div>

            {/* Tagline */}
            <motion.p
              className="text-gray-400 text-sm md:text-base mb-10 tracking-widest uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
            >
              Zero-Touch Growth Engine
            </motion.p>

            {/* Status text with typing effect */}
            <motion.div className="flex items-center gap-3 mb-6">
              {/* Animated dots */}
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-2 h-2 rounded-full"
                    style={{
                      background: phase === 2
                        ? '#34d399'
                        : 'linear-gradient(135deg, #60a5fa, #a855f7)',
                    }}
                    animate={{
                      scale: [1, 1.5, 1],
                      opacity: [0.5, 1, 0.5],
                    }}
                    transition={{
                      duration: 0.8,
                      repeat: Infinity,
                      delay: i * 0.2,
                    }}
                  />
                ))}
              </div>
              <AnimatePresence mode="wait">
                <motion.span
                  key={phase}
                  className="text-gray-300 text-sm md:text-base font-medium"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                  style={{
                    color: phase === 2 ? '#34d399' : undefined,
                  }}
                >
                  {statusTexts[phase]}
                </motion.span>
              </AnimatePresence>
            </motion.div>

            {/* Progress bar */}
            <motion.div
              className="w-64 md:w-80 h-1.5 rounded-full overflow-hidden relative"
              style={{ background: 'rgba(255,255,255,0.08)' }}
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
            >
              <motion.div
                className="h-full rounded-full relative"
                style={{
                  width: `${progress}%`,
                  background: phase === 2
                    ? 'linear-gradient(90deg, #34d399, #2dd4bf)'
                    : 'linear-gradient(90deg, #3b82f6, #a855f7, #ec4899)',
                  transition: 'width 0.1s ease, background 0.5s ease',
                }}
              >
                {/* Shimmer on progress bar */}
                <motion.div
                  className="absolute inset-0"
                  style={{
                    background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.3) 50%, transparent 100%)',
                  }}
                  animate={{ x: ['-100%', '200%'] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </motion.div>
            </motion.div>

            {/* Progress percentage */}
            <motion.span
              className="text-xs text-gray-500 mt-3 font-mono tabular-nums"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1 }}
            >
              {Math.round(progress)}%
            </motion.span>

            {/* Decorative elements */}
            <motion.div
              className="absolute -left-32 md:-left-48 top-1/2 -translate-y-1/2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              transition={{ delay: 1.5 }}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  className="h-[1px] mb-3"
                  style={{
                    width: `${30 + i * 15}px`,
                    background: `linear-gradient(90deg, transparent, rgba(96,165,250,${0.1 + i * 0.1}))`,
                  }}
                  animate={{ opacity: [0.3, 0.8, 0.3] }}
                  transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
                />
              ))}
            </motion.div>
            <motion.div
              className="absolute -right-32 md:-right-48 top-1/2 -translate-y-1/2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.3 }}
              transition={{ delay: 1.5 }}
            >
              {[0, 1, 2, 3, 4].map((i) => (
                <motion.div
                  key={i}
                  className="h-[1px] mb-3 ml-auto"
                  style={{
                    width: `${30 + i * 15}px`,
                    background: `linear-gradient(270deg, transparent, rgba(168,85,247,${0.1 + i * 0.1}))`,
                  }}
                  animate={{ opacity: [0.3, 0.8, 0.3] }}
                  transition={{ duration: 2, delay: i * 0.2, repeat: Infinity }}
                />
              ))}
            </motion.div>
          </div>

          {/* Phase 2: Zoom/reveal overlay */}
          {phase === 2 && (
            <motion.div
              className="absolute inset-0 z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1, delay: 0.8 }}
              style={{
                background: 'radial-gradient(circle at center, rgba(255,255,255,0.05) 0%, transparent 70%)',
              }}
            />
          )}

          {/* Bottom decorative text */}
          <motion.div
            className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.4 }}
            transition={{ delay: 1.2 }}
          >
            <div className="h-[1px] w-12 bg-gradient-to-r from-transparent to-white/20" />
            <span className="text-[10px] text-gray-500 tracking-[0.3em] uppercase font-light">
              Powered by Gemini AI
            </span>
            <div className="h-[1px] w-12 bg-gradient-to-l from-transparent to-white/20" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
