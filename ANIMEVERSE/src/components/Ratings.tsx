import { useMemo, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ExternalLink,
  Minus,
  Quote,
  Sparkles,
  Star,
} from 'lucide-react';
import {
  EDITORIAL_LENSES,
  characters,
  editorialAverage,
  hexToRgb,
} from '../data/characters';

const EASE = [0.16, 1, 0.3, 1] as const;

type RatingsProps = {
  onOpenWorld: (id: string) => void;
};

export function Ratings({ onOpenWorld }: RatingsProps) {
  const reduced = useReducedMotion();
  const [activeId, setActiveId] = useState(characters[0].id);
  const listRef = useRef<HTMLDivElement>(null);

  const active = useMemo(
    () => characters.find((c) => c.id === activeId) ?? characters[0],
    [activeId],
  );
  const activeIndex = characters.findIndex((c) => c.id === active.id);
  const avg = editorialAverage(active.ratings.editorial);

  const style = {
    '--accent': active.palette.accent,
    '--accent-rgb': hexToRgb(active.palette.accent),
    '--accent2': active.palette.accent2,
    '--accent2-rgb': hexToRgb(active.palette.accent2),
    '--accent3': active.palette.accent3,
  } as CSSProperties;

  const onListKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') nextIndex = (activeIndex + 1) % characters.length;
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft')
      nextIndex = (activeIndex - 1 + characters.length) % characters.length;
    else if (e.key === 'Home') nextIndex = 0;
    else if (e.key === 'End') nextIndex = characters.length - 1;
    if (nextIndex === null) return;
    e.preventDefault();
    setActiveId(characters[nextIndex].id);
    window.requestAnimationFrame(() => {
      const rows = listRef.current?.querySelectorAll<HTMLButtonElement>('.ratings__row');
      rows?.[nextIndex]?.focus();
    });
  };

  return (
    <section id="ratings" className="ratings" style={style} aria-labelledby="ratings-title">
      <div className="ratings__bg" aria-hidden="true">
        <span className="ratings__wash ratings__wash--a" />
        <span className="ratings__wash ratings__wash--b" />
        <span className="ratings__kanji jp">{active.kanji}</span>
        <span className="ratings__lines" />
      </div>

      <div className="ratings__inner">
        <div className="ratings__head">
          <motion.div
            className="ratings__title-wrap"
            initial={{ opacity: 0, y: 32 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="eyebrow">
              <Star size={14} strokeWidth={1.9} />
              Ratings &amp; reception
            </span>
            <h2 id="ratings-title" className="section-title">
              The verdict,
              <br />
              <em>world by world.</em>
            </h2>
          </motion.div>

          <motion.div
            className="ratings__lead"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.1 }}
          >
            <p>
              Community scores from MyAnimeList, AniList and IMDb, set beside the ANIMEVERSE editorial lens. Choose a
              heroine to read what soars, what wobbles, and where the story lands.
            </p>
            <div className="ratings__hint">
              <Sparkles size={13} strokeWidth={1.9} />
              Hover, focus or tap a row to change the spotlight
            </div>
          </motion.div>
        </div>

        <div className="ratings__layout">
          <div
            ref={listRef}
            className="ratings__list"
            role="tablist"
            aria-label="Choose an anime"
            aria-orientation="vertical"
            onKeyDown={onListKeyDown}
          >
            {characters.map((c, i) => {
              const selected = c.id === active.id;
              const cAvg = editorialAverage(c.ratings.editorial);
              return (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  id={`ratings-tab-${c.id}`}
                  aria-selected={selected}
                  aria-controls="ratings-panel"
                  tabIndex={selected ? 0 : -1}
                  className={`ratings__row ${selected ? 'is-active' : ''}`}
                  style={{ '--row-accent': c.palette.accent } as CSSProperties}
                  onClick={() => setActiveId(c.id)}
                  onMouseEnter={() => setActiveId(c.id)}
                  onFocus={() => setActiveId(c.id)}
                >
                  <span className="ratings__row-num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="ratings__row-main">
                    <span className="ratings__row-anime">{c.animeFull}</span>
                    <span className="ratings__row-name">
                      {c.name}
                      <span className="jp" aria-hidden="true">
                        {c.kanji}
                      </span>
                    </span>
                  </span>
                  <span className="ratings__row-score">
                    <strong>{cAvg.toFixed(1)}</strong>
                    <small>AV lens</small>
                  </span>
                  <span className="ratings__row-arrow" aria-hidden="true">
                    <ArrowUpRight size={15} strokeWidth={2} />
                  </span>
                </button>
              );
            })}
          </div>

          <div
            className="ratings__panel"
            id="ratings-panel"
            role="tabpanel"
            aria-labelledby={`ratings-tab-${active.id}`}
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                className="ratings__panel-inner"
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, y: -10 }}
                transition={{ duration: reduced ? 0.12 : 0.32, ease: EASE }}
              >
                <div className="ratings__spot-head">
                  <div className="ratings__spot-title">
                    <span className="ratings__spot-kanji jp" aria-hidden="true">
                      {active.kanji}
                    </span>
                    <div className="ratings__spot-copy">
                      <span className="ratings__spot-anime">{active.animeFull}</span>
                      <h3 className="ratings__spot-name">
                        {active.firstName}
                        {active.lastName && <em> {active.lastName}</em>}
                      </h3>
                      <div className="ratings__spot-tags">
                        <span>{active.year}</span>
                        <span>{active.animeProfile.studio}</span>
                        <span>{active.animeProfile.episodes}</span>
                      </div>
                    </div>
                  </div>
                  <div className="ratings__spot-score">
                    <small>ANIMEVERSE lens</small>
                    <strong>{avg.toFixed(1)}</strong>
                    <span>/ 10</span>
                  </div>
                </div>

                <div className="ratings__lenses" aria-label="ANIMEVERSE editorial lens scores">
                  {EDITORIAL_LENSES.map((lens, i) => {
                    const value = active.ratings.editorial[lens.key];
                    return (
                      <div className="lens" key={lens.key}>
                        <div className="lens__row">
                          <span>{lens.label}</span>
                          <strong>{value.toFixed(1)}</strong>
                        </div>
                        <div className="lens__track" aria-hidden="true">
                          <motion.span
                            initial={{ width: 0 }}
                            animate={{ width: `${value * 10}%` }}
                            transition={{ duration: reduced ? 0 : 0.7, delay: reduced ? 0 : 0.08 + i * 0.05, ease: EASE }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="ratings__platforms" aria-label="Community scores">
                  {active.ratings.platforms.map((p) => (
                    <a
                      key={p.source}
                      className="platform"
                      href={p.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${p.source} score for ${active.animeFull}: ${p.score} out of ${p.scale} (opens in a new tab)`}
                    >
                      <span className="platform__top">
                        <span className="platform__source">{p.source}</span>
                        <ExternalLink size={13} strokeWidth={1.9} />
                      </span>
                      <span className="platform__score">
                        <strong>{p.score}</strong>
                        <small>/ {p.scale}</small>
                      </span>
                      <span className="platform__detail">{p.detail}</span>
                      <span className="platform__note">{p.note}</span>
                    </a>
                  ))}
                </div>

                <blockquote className="ratings__verdict">
                  <Quote size={17} strokeWidth={1.8} aria-hidden="true" />
                  <p>{active.ratings.verdict}</p>
                </blockquote>

                <div className="verdict-grid">
                  <div className="verdict-col verdict-col--pro">
                    <h4>
                      <span className="verdict-col__icon">
                        <Check size={13} strokeWidth={2.4} />
                      </span>
                      What soars
                    </h4>
                    <ul>
                      {active.ratings.strengths.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="verdict-col verdict-col--con">
                    <h4>
                      <span className="verdict-col__icon">
                        <Minus size={13} strokeWidth={2.4} />
                      </span>
                      Watch-outs
                    </h4>
                    <ul>
                      {active.ratings.weaknesses.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="ratings__panel-foot">
                  <p className="ratings__source-note">
                    <strong>About the numbers.</strong> Community scores are from{' '}
                    {active.ratings.platforms.map((p, i) => (
                      <span key={p.source}>
                        {i > 0 && (i === active.ratings.platforms.length - 1 ? ' and ' : ', ')}
                        <a href={p.url} target="_blank" rel="noopener noreferrer">
                          {p.source}
                        </a>
                      </span>
                    ))}
                    ; accessed December 2026. Editorial lens scores are ANIMEVERSE’s own subjective ratings, not
                    platform data.
                  </p>
                  <button
                    type="button"
                    className="btn btn--primary ratings__cta"
                    onClick={() => onOpenWorld(active.id)}
                  >
                    <span>Enter {active.firstName}’s world</span>
                    <span className="btn__icon">
                      <ArrowUpRight size={16} strokeWidth={2.2} />
                    </span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
