import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  type CSSProperties,
} from 'react';
import { AnimatePresence, motion, useReducedMotion, type MotionStyle, type Variants } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ExternalLink,
  Heart,
  Layers,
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
  type Character,
} from '../data/characters';
import { seededRandom } from '../lib/utils';
import { FactCard } from './FactCard';
import { LogoMark } from './LogoMark';
import { WorldScene } from './WorldScene';

const EASE = [0.16, 1, 0.3, 1] as const;

const stagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055, delayChildren: 0.1 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.22, ease: 'easeIn' } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.68, ease: EASE } },
};

const SECTIONS = [
  { id: 'profile', num: '01', label: 'Character profile' },
  { id: 'anime', num: '02', label: 'Anime profile' },
  { id: 'ratings', num: '03', label: 'Ratings & reception' },
  { id: 'curiosities', num: '04', label: 'Curiosities' },
];

type CharacterWorldProps = {
  character: Character;
  onClose: () => void;
  onSelect: (id: string) => void;
};

export function CharacterWorld({ character: c, onClose, onSelect }: CharacterWorldProps) {
  const reduced = Boolean(useReducedMotion());
  const overlayRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const index = characters.findIndex((x) => x.id === c.id);
  const prev = characters[(index - 1 + characters.length) % characters.length];
  const next = characters[(index + 1) % characters.length];
  const avg = editorialAverage(c.ratings.editorial);

  const go = useCallback(
    (id: string) => {
      onSelect(id);
      scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
    },
    [onSelect],
  );

  const jumpTo = useCallback(
    (section: string) => {
      const scroller = scrollRef.current;
      if (!scroller) return;
      const target = scroller.querySelector<HTMLElement>(`#world-${section}`);
      if (!target) return;
      const top =
        scroller.scrollTop + target.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 78;
      scroller.scrollTo({ top: Math.max(0, top), behavior: reduced ? 'auto' : 'smooth' });
    },
    [reduced],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        go(next.id);
      } else if (e.key === 'ArrowLeft') {
        go(prev.id);
      } else if (e.key === 'Tab') {
        const root = overlayRef.current;
        if (!root) return;
        const nodes = Array.from(
          root.querySelectorAll<HTMLElement>('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'),
        ).filter((el) => el.offsetWidth > 0 || el.offsetHeight > 0);
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement as HTMLElement | null;
        if (e.shiftKey) {
          if (!active || active === first || !root.contains(active)) {
            e.preventDefault();
            last.focus();
          }
        } else if (!active || active === last || !root.contains(active)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, next.id, prev.id, onClose]);

  useEffect(() => {
    overlayRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0, behavior: 'auto' });
  }, [c.id]);

  const motes = useMemo(() => {
    const rand = seededRandom(c.order * 137 + 29);
    return Array.from({ length: 14 }, (_, i) => ({
      glyph: c.symbols[i % c.symbols.length],
      style: {
        left: `${(4 + rand() * 92).toFixed(1)}%`,
        fontSize: `${(0.62 + rand() * 0.95).toFixed(2)}rem`,
        animationDuration: `${(15 + rand() * 14).toFixed(1)}s`,
        animationDelay: `${(-rand() * 26).toFixed(1)}s`,
        '--drift': `${(rand() * 120 - 60).toFixed(0)}px`,
        '--rot': `${(rand() * 260 - 130).toFixed(0)}deg`,
        '--peak': (0.3 + rand() * 0.45).toFixed(2),
      } as CSSProperties,
    }));
  }, [c]);

  const style = {
    '--accent': c.palette.accent,
    '--accent-rgb': hexToRgb(c.palette.accent),
    '--accent2': c.palette.accent2,
    '--accent2-rgb': hexToRgb(c.palette.accent2),
    '--accent3': c.palette.accent3,
    '--deep': c.palette.deep,
    '--mid': c.palette.mid,
  } as unknown as MotionStyle;

  const nextStyle = {
    '--next-accent': next.palette.accent,
    '--next-rgb': hexToRgb(next.palette.accent),
    '--next-accent2': next.palette.accent2,
  } as CSSProperties;

  return (
    <motion.div
      ref={overlayRef}
      className="world"
      style={style}
      role="dialog"
      aria-modal="true"
      aria-label={`${c.name} — character dossier`}
      tabIndex={-1}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.32, ease: 'easeIn' } }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
    >
      {/* Character-specific atmosphere, crossfading on switch */}
      <div className="world__bgs" aria-hidden="true">
        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={c.id}
            className="world__bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
          >
            <div className="world__wash world__wash--a" />
            <div className="world__wash world__wash--b" />
            <div className="world__grid-lines" />
            <span className="world__bg-kanji jp">{c.kanji}</span>
          </motion.div>
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={`${c.id}-motes`}
          className="world__motes"
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
        >
          {motes.map((m, i) => (
            <span key={i} className="world__mote" style={m.style}>
              {m.glyph}
            </span>
          ))}
        </motion.div>
      </AnimatePresence>

      <header className="world__bar">
        <button type="button" className="world__back" onClick={onClose}>
          <span className="world__back-icon">
            <ArrowLeft size={17} strokeWidth={2} />
          </span>
          <span className="world__back-text">Back to the universe</span>
          <kbd>Esc</kbd>
        </button>
        <div className="world__brand" aria-hidden="true">
          <LogoMark size={18} />
          <span>
            ANIME<span>VERSE</span>
          </span>
        </div>
        <div className="world__nav" aria-label="World navigation">
          <button type="button" onClick={() => go(prev.id)} aria-label={`Previous world: ${prev.name}`}>
            <ArrowLeft size={18} strokeWidth={1.8} />
          </button>
          <span className="world__count">
            <strong>{String(index + 1).padStart(2, '0')}</strong> / {String(characters.length).padStart(2, '0')}
          </span>
          <button type="button" onClick={() => go(next.id)} aria-label={`Next world: ${next.name}`}>
            <ArrowRight size={18} strokeWidth={1.8} />
          </button>
        </div>
      </header>

      <div className="world__scroll" ref={scrollRef}>
        <div className="world__dossier">
          {/* ---------- World hero ---------- */}
          <section className="world-hero" aria-labelledby="world-name">
            <div className="world-hero__copy">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={c.id} variants={stagger} initial="hidden" animate="show" exit="exit">
                  <motion.div className="world-hero__meta" variants={item}>
                    <span className="world-hero__index">
                      World {String(index + 1).padStart(2, '0')} / {String(characters.length).padStart(2, '0')}
                    </span>
                    <i />
                    <span>{c.year}</span>
                    <i />
                    <span className="jp">{c.jpName}</span>
                  </motion.div>

                  <motion.div className="world-hero__anime" variants={item}>
                    <span>{c.animeFull}</span>
                  </motion.div>

                  <motion.h2 id="world-name" className="world__name" variants={item}>
                    {c.firstName}
                    {c.lastName && <em> {c.lastName}</em>}
                  </motion.h2>

                  <motion.div className="world-hero__alias" variants={item}>
                    <span className="world-hero__alias-label">Also known as</span>
                    <span>{c.nickname}</span>
                  </motion.div>

                  <motion.p className="world__tagline" variants={item}>
                    {c.tagline}
                  </motion.p>

                  <motion.p className="world-hero__intro" variants={item}>
                    {c.intro}
                  </motion.p>

                  <motion.div className="world-hero__chips" variants={item}>
                    <span>
                      <Star size={13} strokeWidth={2} />
                      {c.role}
                    </span>
                    <span className="jp">
                      {c.kanji} · {c.kanjiMeaning}
                    </span>
                  </motion.div>

                  <motion.div className="world-hero__actions" variants={item}>
                    <button type="button" className="btn btn--primary" onClick={() => jumpTo('profile')}>
                      <span>Read her dossier</span>
                      <span className="btn__icon">
                        <BookOpen size={15} strokeWidth={2.2} />
                      </span>
                    </button>
                    <button type="button" className="btn btn--ghost" onClick={() => jumpTo('curiosities')}>
                      <span>{c.trivia.length} curiosities</span>
                      <Sparkles size={15} strokeWidth={2} />
                    </button>
                  </motion.div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="world-hero__visual">
              <div className="world-hero__stage">
                <WorldScene character={c} />
                <div className="world-hero__stage-top">
                  <span className="world-hero__live">
                    <i />
                    Living portrait
                  </span>
                  <span className="world-hero__stage-kanji jp" aria-hidden="true">
                    {c.kanji}
                  </span>
                </div>
                <div className="world-hero__stage-label" aria-hidden="true">
                  <span className="world-hero__stage-symbol">{c.symbols[0]}</span>
                  <div>
                    <strong>{c.kanjiMeaning}</strong>
                    <small>
                      {String(index + 1).padStart(2, '0')} — {String(characters.length).padStart(2, '0')}
                    </small>
                  </div>
                </div>
              </div>
              <p className="world-hero__caption">
                <span>Living portrait</span> — original 2D key artwork animated with a real-time shader: breath, hair,
                cloth and camera. Not a rigged 3D model.
              </p>
            </div>

            <nav className="world-hero__tabs" aria-label="Dossier sections">
              {SECTIONS.map((s) => (
                <button key={s.id} type="button" onClick={() => jumpTo(s.id)}>
                  <span>{s.num}</span>
                  {s.label}
                </button>
              ))}
            </nav>
          </section>

          {/* ---------- Dossier ---------- */}
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${c.id}-dossier`}
              className="world__sections"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: reduced ? 0.15 : 0.38, ease: EASE }}
            >
              {/* 01 — Character profile */}
              <section id="world-profile" className="dossier__section" aria-labelledby="profile-title">
                <header className="dossier__head">
                  <div className="dossier__head-title">
                    <span className="dossier__num">01</span>
                    <h3 id="profile-title" className="dossier__title">
                      Character profile
                    </h3>
                  </div>
                  <p>
                    The woman behind the icon — her story, her spirit, and the strengths she carries into every scene.
                  </p>
                </header>

                <div className="profile__top">
                  <div className="profile__story">
                    <article className="profile__block">
                      <h4>
                        <BookOpen size={15} strokeWidth={1.9} />
                        The story so far
                      </h4>
                      <p>{c.synopsis}</p>
                    </article>
                    <article className="profile__block">
                      <h4>
                        <Heart size={15} strokeWidth={1.9} />
                        Personality &amp; spirit
                      </h4>
                      <p>{c.personality}</p>
                      <div className="world__traits">
                        {c.traits.map((trait) => (
                          <span key={trait}>{trait}</span>
                        ))}
                      </div>
                    </article>
                    <blockquote className="profile__essence">
                      <Quote size={18} strokeWidth={1.8} aria-hidden="true" />
                      <p>“{c.essence}”</p>
                    </blockquote>
                  </div>

                  <aside className="profile__glance" aria-label="At a glance">
                    <span className="profile__glance-label">At a glance</span>
                    <dl className="profile__glance-list">
                      <div>
                        <dt>Full name</dt>
                        <dd>{c.name}</dd>
                      </div>
                      <div>
                        <dt>Alias / nickname</dt>
                        <dd>{c.nickname}</dd>
                      </div>
                      <div>
                        <dt>Anime</dt>
                        <dd>
                          {c.animeFull} <span>({c.year})</span>
                        </dd>
                      </div>
                      <div>
                        <dt>Role</dt>
                        <dd>{c.role}</dd>
                      </div>
                      <div>
                        <dt>Voice · JP</dt>
                        <dd>{c.voice.jp}</dd>
                      </div>
                      <div>
                        <dt>Voice · EN</dt>
                        <dd>{c.voice.en}</dd>
                      </div>
                      {c.facts.map((f) => (
                        <div key={f.label}>
                          <dt>{f.label}</dt>
                          <dd>{f.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </aside>
                </div>

                <div className="profile__lower">
                  <div className="profile__abilities">
                    <h4 className="profile__subhead">
                      <Sparkles size={15} strokeWidth={1.9} />
                      Abilities &amp; signature traits
                    </h4>
                    <div className="abilities">
                      {c.abilities.map((a, i) => (
                        <article className="ability" key={a.name}>
                          <span className="ability__num">{String(i + 1).padStart(2, '0')}</span>
                          <h5>{a.name}</h5>
                          <p>{a.description}</p>
                        </article>
                      ))}
                    </div>
                  </div>

                  <aside className="profile__aside">
                    <div className="profile__attrs">
                      <h4 className="profile__subhead">
                        <Layers size={15} strokeWidth={1.9} />
                        Inner constellation
                      </h4>
                      <div className="attrs">
                        {c.attributes.map((a, i) => (
                          <div className="attr" key={a.label}>
                            <div className="attr__row">
                              <span>{a.label}</span>
                              <strong>{a.value}</strong>
                            </div>
                            <div className="attr__track" aria-hidden="true">
                              <motion.div
                                className="attr__fill"
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{ duration: reduced ? 0 : 0.9, delay: reduced ? 0 : 0.2 + i * 0.08, ease: EASE }}
                                style={{ width: `${a.value}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="profile__palette">
                      <small>World palette</small>
                      <div className="profile__swatches">
                        {[
                          { hex: c.palette.accent, label: 'Accent' },
                          { hex: c.palette.accent2, label: 'Glow' },
                          { hex: c.palette.accent3, label: 'Air' },
                          { hex: c.palette.mid, label: 'Dusk' },
                        ].map((s) => (
                          <span key={s.label}>
                            <i style={{ background: s.hex }} />
                            <small>{s.label}</small>
                          </span>
                        ))}
                      </div>
                    </div>
                  </aside>
                </div>
              </section>

              {/* 02 — Anime profile */}
              <section id="world-anime" className="dossier__section" aria-labelledby="anime-title">
                <header className="dossier__head">
                  <div className="dossier__head-title">
                    <span className="dossier__num">02</span>
                    <h3 id="anime-title" className="dossier__title">
                      Anime profile
                    </h3>
                  </div>
                  <p>The series that introduced her — who made it, when it aired, and how it was received.</p>
                </header>

                <div className="anime-banner">
                  <div className="anime-banner__main">
                    <span className="anime-banner__label">The anime</span>
                    <h4 className="anime-banner__title">{c.animeFull}</h4>
                    <div className="anime-banner__genres">
                      {c.animeProfile.genres.map((g) => (
                        <span key={g}>{g}</span>
                      ))}
                    </div>
                  </div>
                  <div className="anime-banner__year">
                    <strong>{c.year}</strong>
                    <span>premiere</span>
                  </div>
                </div>

                <div className="anime-grid">
                  {[
                    { label: 'Format', value: c.animeProfile.format },
                    { label: 'Source material', value: c.animeProfile.source },
                    { label: 'Studio', value: c.animeProfile.studio },
                    { label: 'Director', value: c.animeProfile.director },
                    { label: 'Music', value: c.animeProfile.music },
                    { label: 'Seasons & films', value: c.animeProfile.seasons },
                    { label: 'Episodes', value: c.animeProfile.episodes },
                    { label: 'Run', value: c.animeProfile.run },
                    { label: 'Status', value: c.animeProfile.status },
                  ].map((cell) => (
                    <div className="anime-cell" key={cell.label}>
                      <span>{cell.label}</span>
                      <p>{cell.value}</p>
                    </div>
                  ))}
                </div>

                <div className="anime-story">
                  <article>
                    <h4>Synopsis</h4>
                    <p>{c.animeProfile.synopsis}</p>
                  </article>
                  <article>
                    <h4>Reception</h4>
                    <p>{c.animeProfile.reception}</p>
                  </article>
                </div>
              </section>

              {/* 03 — Ratings & reception */}
              <section id="world-ratings" className="dossier__section" aria-labelledby="ratings-panel-title">
                <header className="dossier__head">
                  <div className="dossier__head-title">
                    <span className="dossier__num">03</span>
                    <h3 id="ratings-panel-title" className="dossier__title">
                      Ratings &amp; reception
                    </h3>
                  </div>
                  <p>Community scores meet an editorial lens — what lands, what stumbles, and who the show is for.</p>
                </header>

                <div className="world-ratings">
                  <div className="world-ratings__platforms">
                    {c.ratings.platforms.map((p) => (
                      <a
                        key={p.source}
                        className="platform"
                        href={p.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${p.source} score for ${c.animeFull}: ${p.score} out of ${p.scale} (opens in a new tab)`}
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

                  <div className="world-ratings__lens">
                    <div className="world-ratings__lens-head">
                      <div>
                        <span>Editorial lens</span>
                        <small>ANIMEVERSE’s subjective read</small>
                      </div>
                      <strong>
                        {avg.toFixed(1)}
                        <small>/ 10</small>
                      </strong>
                    </div>
                    <div className="world-ratings__bars">
                      {EDITORIAL_LENSES.map((lens, i) => {
                        const value = c.ratings.editorial[lens.key];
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
                                transition={{ duration: reduced ? 0 : 0.65, delay: reduced ? 0 : 0.1 + i * 0.05, ease: EASE }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <blockquote className="world-ratings__verdict">
                  <Quote size={18} strokeWidth={1.8} aria-hidden="true" />
                  <p>{c.ratings.verdict}</p>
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
                      {c.ratings.strengths.map((s) => (
                        <li key={s}>{s}</li>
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
                      {c.ratings.weaknesses.map((w) => (
                        <li key={w}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <p className="ratings__source-note world-ratings__note">
                  <strong>About the numbers.</strong> Community scores are from{' '}
                  {c.ratings.platforms.map((p, i) => (
                    <span key={p.source}>
                      {i > 0 && (i === c.ratings.platforms.length - 1 ? ' and ' : ', ')}
                      <a href={p.url} target="_blank" rel="noopener noreferrer">
                        {p.source}
                      </a>
                    </span>
                  ))}
                  ; accessed December 2026. Editorial lens scores are ANIMEVERSE’s own subjective ratings, not platform
                  data.
                </p>
              </section>

              {/* 04 — Curiosities */}
              <section id="world-curiosities" className="dossier__section" aria-labelledby="curiosities-panel-title">
                <header className="dossier__head">
                  <div className="dossier__head-title">
                    <span className="dossier__num">04</span>
                    <h3 id="curiosities-panel-title" className="dossier__title">
                      Things you probably didn&rsquo;t know
                    </h3>
                  </div>
                  <p>Five stories from the making of {c.anime} — design, voice craft, production and fan history.</p>
                </header>

                <div className="world-curiosities__grid">
                  {c.trivia.map((fact, i) => (
                    <FactCard key={fact.id} fact={fact} character={c} index={i} />
                  ))}
                </div>

                <div className="world__sources">
                  <div>
                    <h4>Sources &amp; further reading</h4>
                    <p>
                      Scores accessed December 2026. Character, production and reception notes were compiled from the
                      pages below; editorial lens scores remain ANIMEVERSE’s own.
                    </p>
                  </div>
                  <div className="world__source-links">
                    {c.sources.map((s) => (
                      <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer">
                        {s.label}
                        <ArrowUpRight size={14} strokeWidth={2} />
                      </a>
                    ))}
                  </div>
                </div>
              </section>

              {/* Next world */}
              <section className="world-next" style={nextStyle} aria-label={`Next world: ${next.name}`}>
                <div className="world-next__copy">
                  <span className="world-next__label">
                    Next world · {String(((index + 1) % characters.length) + 1).padStart(2, '0')} /{' '}
                    {String(characters.length).padStart(2, '0')}
                  </span>
                  <span className="world-next__anime">{next.animeFull}</span>
                  <h3 className="world-next__name">
                    {next.firstName}
                    {next.lastName && <em> {next.lastName}</em>}
                  </h3>
                </div>
                <button type="button" className="world-next__btn" onClick={() => go(next.id)}>
                  <span>Step into {next.firstName}’s world</span>
                  <span className="world-next__icon">
                    <ArrowRight size={18} strokeWidth={2} />
                  </span>
                </button>
              </section>

              <footer className="world__foot">
                <span>
                  ANIMEVERSE · {c.name} dossier · {c.animeFull}
                </span>
                <button type="button" onClick={onClose}>
                  Back to the universe
                  <ArrowLeft size={13} strokeWidth={2} />
                </button>
              </footer>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
