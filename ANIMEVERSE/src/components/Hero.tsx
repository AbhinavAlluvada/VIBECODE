import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion, type Variants } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Pause, Play } from 'lucide-react';
import { HERO_ORDER, characters, getCharacter, hexToRgb } from '../data/characters';
import { scrollToId } from '../lib/utils';
import { HeroScene } from './HeroScene';

const EASE = [0.16, 1, 0.3, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.085, delayChildren: 0.05 } },
};

const rise: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
};

const lineReveal: Variants = {
  hidden: { y: '112%' },
  show: { y: '0%', transition: { duration: 1.05, ease: EASE } },
};

type HeroProps = {
  ready: boolean;
  suspended?: boolean;
  onOpenWorld: (id: string) => void;
};

export function Hero({ ready, suspended = false, onOpenWorld }: HeroProps) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [cycle, setCycle] = useState(0);

  const heroCharacters = useMemo(
    () => HERO_ORDER.map((id) => getCharacter(id)).filter((c): c is (typeof characters)[number] => Boolean(c)),
    [],
  );
  const active = heroCharacters[activeIndex];
  const nextChar = heroCharacters[(activeIndex + 1) % heroCharacters.length];
  const paused = suspended || !inView;

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.06 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || paused || reduced) return;
    const timer = window.setInterval(() => {
      setActiveIndex((i) => (i + 1) % heroCharacters.length);
    }, 6400);
    return () => window.clearInterval(timer);
  }, [playing, paused, reduced, cycle, heroCharacters.length]);

  const select = (index: number) => {
    setActiveIndex(index);
    setCycle((c) => c + 1);
  };

  const style = {
    '--accent': active.palette.accent,
    '--accent-rgb': hexToRgb(active.palette.accent),
    '--accent2': active.palette.accent2,
    '--accent2-rgb': hexToRgb(active.palette.accent2),
    '--accent3': active.palette.accent3,
  } as CSSProperties;

  return (
    <section
      ref={sectionRef}
      id="home"
      className="hero"
      style={style}
      aria-label="ANIMEVERSE introduction"
      data-active={active.id}
    >
      <div className="hero__bg" aria-hidden="true">
        <div className="hero__wash hero__wash--a" />
        <div className="hero__wash hero__wash--b" />
        <div className="hero__rays" />
        <div className="hero__grid" />
        <div className="hero__halo" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={active.id}
            className="hero__kanji jp"
            initial={{ opacity: 0, scale: 1.04, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            {active.kanji}
          </motion.span>
        </AnimatePresence>
        <span className="hero__vignette" />
      </div>

      <motion.div
        className="hero__stage"
        initial={{ opacity: 0, scale: 1.035 }}
        animate={ready ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 1.035 }}
        transition={{ duration: 1.35, ease: EASE, delay: 0.12 }}
      >
        <HeroScene character={active} suspended={paused} />
      </motion.div>

      <motion.div className="hero__content" variants={container} initial="hidden" animate={ready ? 'show' : 'hidden'}>
        <motion.div className="eyebrow hero__eyebrow" variants={rise}>
          <span className="eyebrow__dot" />
          A living atlas of anime heroines
        </motion.div>

        <h1 className="hero__title" aria-label="ANIMEVERSE">
          <span className="hero__line">
            <motion.span className="hero__word" variants={lineReveal}>
              ANIME
            </motion.span>
          </span>
          <span className="hero__line">
            <motion.span className="hero__word hero__word--accent" variants={lineReveal}>
              VERSE
            </motion.span>
          </span>
        </h1>

        <motion.p className="hero__sub" variants={rise}>
          Enter a universe of unforgettable characters — where every heroine breathes, and every world remembers
          you.
        </motion.p>

        <motion.div className="hero__actions" variants={rise}>
          <button type="button" className="btn btn--primary" onClick={() => scrollToId('collection', Boolean(reduced))}>
            <span>Explore the Collection</span>
            <span className="btn__icon">
              <ArrowRight size={16} strokeWidth={2.2} />
            </span>
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => onOpenWorld(active.id)}>
            <span>Enter {active.firstName}’s world</span>
            <ArrowUpRight size={16} strokeWidth={2} />
          </button>
        </motion.div>

        <motion.dl className="hero__stats" variants={rise}>
          <div>
            <dt>08</dt>
            <dd>Iconic heroines</dd>
          </div>
          <div>
            <dt>08</dt>
            <dd>Living worlds</dd>
          </div>
          <div>
            <dt>40</dt>
            <dd>Hidden stories</dd>
          </div>
        </motion.dl>
      </motion.div>

      <motion.aside
        className="hero__now"
        aria-label="Featured character"
        initial={{ opacity: 0, y: 22 }}
        animate={ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 22 }}
        transition={{ duration: 0.9, ease: EASE, delay: 0.55 }}
      >
        <div className="hero__now-top">
          <span className="hero__now-label">
            <i />
            Now featuring
          </span>
          <div className="hero__now-count" aria-hidden="true">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={active.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
              >
                {String(activeIndex + 1).padStart(2, '0')}
              </motion.span>
            </AnimatePresence>
            <small>/ {String(heroCharacters.length).padStart(2, '0')}</small>
          </div>
        </div>

        <div className="hero__now-main">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={active.id}
              className="hero__now-copy"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.32, ease: 'easeOut' }}
            >
              <span className="hero__now-anime">{active.animeFull}</span>
              <strong className="hero__now-name">
                {active.firstName}
                {active.lastName && <em> {active.lastName}</em>}
              </strong>
              <span className="hero__now-meta">{active.nickname}</span>
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="hero__now-foot">
          <div className="hero__segs" role="group" aria-label="Choose a featured character">
            {heroCharacters.map((c, i) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={i === activeIndex}
                aria-label={`Show ${c.name}`}
                className={`hero__seg ${i === activeIndex ? 'is-active' : ''}`}
                onClick={() => select(i)}
              />
            ))}
          </div>
          <div className="hero__now-tools">
            <span className="hero__now-next">Next · {nextChar.firstName}</span>
            <button
              type="button"
              className="hero__pause"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'Pause character rotation' : 'Play character rotation'}
              aria-pressed={!playing}
            >
              {playing ? <Pause size={11} strokeWidth={2.4} /> : <Play size={11} strokeWidth={2.4} />}
            </button>
          </div>
        </div>
      </motion.aside>

      <motion.div
        className="hero__scroll"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : { opacity: 0 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        aria-hidden="true"
      >
        <span>Scroll to explore</span>
        <i />
      </motion.div>
    </section>
  );
}
