import { useRef, type PointerEvent } from 'react';
import type { MotionStyle } from 'framer-motion';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { hexToRgb, type Character } from '../data/characters';

const EASE = [0.16, 1, 0.3, 1] as const;

type CharacterCardProps = {
  character: Character;
  index: number;
  onOpen: (id: string) => void;
};

export function CharacterCard({ character, index, onOpen }: CharacterCardProps) {
  const reduced = useReducedMotion();
  const hitRef = useRef<HTMLButtonElement>(null);
  const c = character;

  const handleMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduced || e.pointerType !== 'mouse') return;
    const el = hitRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    el.style.setProperty('--rx', `${(-py * 4).toFixed(2)}deg`);
    el.style.setProperty('--ry', `${(px * 5).toFixed(2)}deg`);
    el.style.setProperty('--mx', `${((px + 0.5) * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${((py + 0.5) * 100).toFixed(1)}%`);
  };

  const handleLeave = () => {
    const el = hitRef.current;
    if (!el) return;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '32%');
  };

  const style = {
    '--accent': c.palette.accent,
    '--accent-rgb': hexToRgb(c.palette.accent),
    '--accent2': c.palette.accent2,
    '--accent2-rgb': hexToRgb(c.palette.accent2),
    '--accent3': c.palette.accent3,
    '--deep': c.palette.deep,
    '--mid': c.palette.mid,
  } as unknown as MotionStyle;

  return (
    <motion.article
      className="card"
      style={style}
      initial={{ opacity: 0, y: 46 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.85, ease: EASE, delay: (index % 4) * 0.07 }}
    >
      <button
        ref={hitRef}
        type="button"
        className="card__hit"
        onClick={() => onOpen(c.id)}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        aria-label={`Enter ${c.name}’s world from ${c.animeFull}`}
      >
        <div className="card__bg" aria-hidden="true">
          <span className="card__watermark jp">{c.kanji}</span>
          <div className="card__ring" />
          <div className="card__glow" />
          <div className="card__ornaments">
            {Array.from({ length: 6 }).map((_, i) => (
              <span key={i} className="card__ornament">
                {c.symbols[i % c.symbols.length]}
              </span>
            ))}
          </div>
          <div className="card__grid" />
        </div>

        <header className="card__top">
          <span className="card__index">{String(c.order).padStart(2, '0')}</span>
          <span className="card__year">{c.year}</span>
          <span className="card__kanji jp" aria-hidden="true">
            {c.kanji}
          </span>
        </header>

        <div className="card__figure" aria-hidden="true">
          <span className="card__figure-aura" />
          <img src={c.image} alt="" loading="lazy" decoding="async" draggable={false} />
        </div>

        <div className="card__spot" aria-hidden="true" />

        <div className="card__panel">
          <span className="card__anime">{c.animeFull}</span>
          <h3 className="card__name">
            {c.firstName}
            {c.lastName && <em> {c.lastName}</em>}
          </h3>
          <p className="card__tagline">{c.tagline}</p>
          <div className="card__foot">
            <div className="card__palette" aria-label={`${c.name} color palette`}>
              <span className="card__swatches" aria-hidden="true">
                <i style={{ background: c.palette.accent }} />
                <i style={{ background: c.palette.accent2 }} />
                <i style={{ background: c.palette.accent3 }} />
              </span>
              <span className="card__meaning">{c.kanjiMeaning}</span>
            </div>
            <div className="card__action">
              <span className="card__enter">Enter world</span>
              <span className="card__arrow">
                <ArrowUpRight size={17} strokeWidth={2} />
              </span>
            </div>
          </div>
        </div>
      </button>
    </motion.article>
  );
}
