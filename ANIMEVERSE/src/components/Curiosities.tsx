import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, LockKeyhole, Sparkles } from 'lucide-react';
import { characters, hexToRgb } from '../data/characters';
import { FactCard } from './FactCard';

const EASE = [0.16, 1, 0.3, 1] as const;

type CuriositiesProps = {
  onOpenWorld: (id: string) => void;
};

function layoutClass(index: number) {
  if (index === 0) return 'fact--lead';
  if (index < 3) return 'fact--side';
  return 'fact--half';
}

export function Curiosities({ onOpenWorld }: CuriositiesProps) {
  const reduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState('rem');
  const tabsRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => characters.find((c) => c.id === selectedId) ?? characters[0],
    [selectedId],
  );
  const selectedIndex = characters.findIndex((c) => c.id === selected.id);
  const sealed = selected.trivia.filter((t) => t.spoiler).length;

  const style = {
    '--accent': selected.palette.accent,
    '--accent-rgb': hexToRgb(selected.palette.accent),
    '--accent2': selected.palette.accent2,
    '--accent2-rgb': hexToRgb(selected.palette.accent2),
    '--accent3': selected.palette.accent3,
  } as CSSProperties;

  const onTabKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (selectedIndex + 1) % characters.length;
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
      next = (selectedIndex - 1 + characters.length) % characters.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = characters.length - 1;
    if (next === null) return;
    e.preventDefault();
    setSelectedId(characters[next].id);
    window.requestAnimationFrame(() => {
      const tabs = tabsRef.current?.querySelectorAll<HTMLButtonElement>('.curiosities__tab');
      tabs?.[next]?.focus();
    });
  };

  return (
    <section id="curiosities" className="curiosities" style={style} aria-labelledby="curiosities-title">
      <div className="curiosities__bg" aria-hidden="true">
        <span className="curiosities__wash curiosities__wash--a" />
        <span className="curiosities__wash curiosities__wash--b" />
        <span className="curiosities__kanji jp">{selected.kanji}</span>
      </div>

      <div className="curiosities__inner">
        <div className="curiosities__head">
          <motion.div
            className="curiosities__title-wrap"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="eyebrow">
              <Sparkles size={14} strokeWidth={1.8} />
              Curiosities
            </span>
            <h2 id="curiosities-title" className="section-title">
              Things you probably
              <br />
              <em>didn&rsquo;t know.</em>
            </h2>
          </motion.div>

          <motion.div
            className="curiosities__lead"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          >
            <p>
              Production lore, design secrets, voice-room stories and fan moments — forty small revelations across
              eight worlds. Spoilers stay sealed behind an explicit reveal.
            </p>
            <div className="curiosities__meta">
              <span>
                <strong>40</strong> stories
              </span>
              <i />
              <span>
                <strong>07</strong> sealed spoilers
              </span>
              <i />
              <span>
                <strong>01</strong> spoiler-free heroine
              </span>
            </div>
          </motion.div>
        </div>

        <div className="curiosities__picker">
          <div
            ref={tabsRef}
            className="curiosities__tabs"
            role="tablist"
            aria-label="Choose a heroine’s fact cards"
            onKeyDown={onTabKeyDown}
          >
            {characters.map((c) => {
              const active = c.id === selected.id;
              return (
                <button
                  key={c.id}
                  id={`curiosities-tab-${c.id}`}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-controls="curiosities-panel"
                  tabIndex={active ? 0 : -1}
                  className={`curiosities__tab ${active ? 'is-active' : ''}`}
                  style={{ '--tab-accent': c.palette.accent } as CSSProperties}
                  onClick={() => setSelectedId(c.id)}
                >
                  <span className="jp" aria-hidden="true">
                    {c.kanji}
                  </span>
                  {c.firstName}
                </button>
              );
            })}
          </div>
          <div className="curiosities__status" aria-live="polite">
            <strong>{selected.name}</strong>
            <span>
              {selected.trivia.length} cards
              {sealed > 0 && (
                <>
                  {' '}
                  · <LockKeyhole size={11} strokeWidth={2} /> 1 sealed spoiler
                </>
              )}
            </span>
          </div>
        </div>

        <div
          id="curiosities-panel"
          role="tabpanel"
          aria-labelledby={`curiosities-tab-${selected.id}`}
          className="curiosities__panel"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={selected.id}
              className="curiosities__grid"
              initial={{ opacity: 0, y: reduced ? 0 : 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: reduced ? 0 : -10 }}
              transition={{ duration: reduced ? 0.12 : 0.34, ease: EASE }}
            >
              {selected.trivia.map((fact, i) => (
                <FactCard
                  key={fact.id}
                  fact={fact}
                  character={selected}
                  index={i}
                  className={layoutClass(i)}
                />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="curiosities__foot">
          <p>
            <strong>{selected.firstName}’s full dossier</strong> goes deeper — abilities, the anime profile, platform
            scores and every curiosity in one place.
          </p>
          <button type="button" className="btn btn--ghost" onClick={() => onOpenWorld(selected.id)}>
            <span>Open {selected.firstName}’s world</span>
            <ArrowUpRight size={16} strokeWidth={2} />
          </button>
        </div>
      </div>
    </section>
  );
}
