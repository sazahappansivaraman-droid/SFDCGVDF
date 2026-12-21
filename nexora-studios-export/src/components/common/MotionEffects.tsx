import React, { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Gamepad2 } from 'lucide-react';
import { AGENCY_NAME, AGENCY_TAGLINE } from '../../config/constants';

/**
 * 1. ENTER ANIMATION: Cinematic Black & Gold intro reveal when entering the website.
 */
export const EnterIntroAnimation: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(!prefersReduced);

  useEffect(() => {
    if (prefersReduced) return;
    const timer = setTimeout(() => setVisible(false), 1450);
    return () => clearTimeout(timer);
  }, [prefersReduced]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="nexora-enter-splash"
          initial={{ opacity: 1 }}
          exit={{ y: '-100%', opacity: 0.85 }}
          transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }}
          onClick={() => setVisible(false)}
          role="button"
          tabIndex={0}
          aria-label="Skip intro animation"
          className="fixed inset-0 z-[120] bg-[#050505] flex flex-col items-center justify-center gap-5 cursor-pointer overflow-hidden"
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.22),transparent_58%)]" />

          <motion.div
            initial={{ scale: 0.5, rotate: -25, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#B8860B] via-[#FFD970] to-[#D4AF37] p-[2px] shadow-[0_0_50px_rgba(212,175,55,0.6)]"
          >
            <div className="w-full h-full rounded-[14px] bg-[#070604] flex items-center justify-center">
              <Gamepad2 className="w-10 h-10 text-[#FFD970]" />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16, letterSpacing: '0.4em' }}
            animate={{ opacity: 1, y: 0, letterSpacing: '0.2em' }}
            transition={{ duration: 0.65, delay: 0.18 }}
            className="text-center px-4"
          >
            <h1 className="font-display font-bold text-3xl sm:text-5xl nx-gradient-text">
              {AGENCY_NAME}
            </h1>
            <p className="mt-2 font-mono text-xs sm:text-sm uppercase tracking-[0.35em] text-[#D4AF37]/85">
              {AGENCY_TAGLINE}
            </p>
          </motion.div>

          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.05, delay: 0.15, ease: 'easeInOut' }}
            className="w-48 sm:w-64 h-[2px] origin-left bg-gradient-to-r from-[#B8860B] via-[#FFD970] to-[#D4AF37] rounded-full"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

/**
 * 2. PAGE-FLIP ANIMATION: Smooth 3D card/page flip when navigating between routes.
 */
export const PageFlipTransition: React.FC<{
  routeKey: string;
  children: React.ReactNode;
}> = ({ routeKey, children }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <>{children}</>;
  }

  return (
    <div className="nx-perspective w-full">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={routeKey}
          initial={{ opacity: 0, rotateY: -14, scale: 0.96, y: 18 }}
          animate={{ opacity: 1, rotateY: 0, scale: 1, y: 0 }}
          exit={{ opacity: 0, rotateY: 14, scale: 0.96, y: -12 }}
          transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
          style={{ transformOrigin: 'center center' }}
        >
          {children}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

/**
 * 3A. SCROLL ANIMATION: Glowing golden scroll progress bar fixed to top of viewport.
 */
export const ScrollProgressBar: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX }}
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[100] bg-gradient-to-r from-[#B8860B] via-[#FFD970] to-[#D4AF37] shadow-[0_0_12px_rgba(245,197,66,0.75)]"
    />
  );
};

/**
 * 3B. SCROLL ANIMATION: Subtle parallax golden orb drifting behind content on scroll.
 */
export const ParallaxGoldAura: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 2200], [0, 260]);
  const y2 = useTransform(scrollY, [0, 2200], [0, -180]);
  const rotate = useTransform(scrollY, [0, 2200], [0, 55]);

  if (prefersReduced) return null;

  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden -z-10" aria-hidden="true">
      <motion.div
        style={{ y: y1, rotate }}
        className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-[#D4AF37]/[0.07] blur-[100px]"
      />
      <motion.div
        style={{ y: y2 }}
        className="absolute top-[40%] -right-40 w-[460px] h-[460px] rounded-full bg-[#F5C542]/[0.06] blur-[110px]"
      />
    </div>
  );
};

/**
 * 3C. SCROLL ANIMATION: Reveal sections smoothly with elevation & tilt as user scrolls into view.
 */
export const ScrollReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
  direction?: 'up' | 'left' | 'right';
}> = ({ children, className = '', delay = 0, direction = 'up' }) => {
  const prefersReduced = useReducedMotion();
  if (prefersReduced) return <div className={className}>{children}</div>;

  const initialOffset =
    direction === 'left'
      ? { x: -34, y: 0 }
      : direction === 'right'
        ? { x: 34, y: 0 }
        : { x: 0, y: 34 };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, scale: 0.97, ...initialOffset }}
      whileInView={{ opacity: 1, scale: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: 0.14 }}
      transition={{ duration: 0.58, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
};
