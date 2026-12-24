import { useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { LogoMark } from './LogoMark';

type IntroProps = {
  onFinish: () => void;
};

const easeOut = [0.16, 1, 0.3, 1] as const;

export function Intro({ onFinish }: IntroProps) {
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) {
      onFinish();
      return;
    }
    const timer = window.setTimeout(onFinish, 1650);
    return () => window.clearTimeout(timer);
  }, [onFinish, reduced]);

  if (reduced) return null;

  return (
    <motion.div
      className="intro"
      initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={{ duration: 0.95, ease: [0.83, 0, 0.17, 1] }}
      aria-hidden="true"
    >
      <div className="intro__glow" />
      <div className="intro__content">
        <motion.div
          className="intro__mark"
          initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          transition={{ duration: 0.9, ease: easeOut }}
        >
          <LogoMark size={46} />
        </motion.div>
        <div className="intro__word" aria-label="ANIMEVERSE">
          {'ANIMEVERSE'.split('').map((letter, i) => (
            <span key={i} className="intro__letter-wrap">
              <motion.span
                className="intro__letter"
                initial={{ y: '110%' }}
                animate={{ y: '0%' }}
                transition={{ duration: 0.85, delay: 0.12 + i * 0.035, ease: easeOut }}
              >
                {letter}
              </motion.span>
            </span>
          ))}
        </div>
        <motion.div
          className="intro__sub"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.6 }}
        >
          <span>Entering the universe</span>
          <span className="intro__line" />
          <span>08 worlds await</span>
        </motion.div>
      </div>
    </motion.div>
  );
}
