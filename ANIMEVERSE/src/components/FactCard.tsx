import { useId, useState, type CSSProperties } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  Eye,
  EyeOff,
  Film,
  Lightbulb,
  LockKeyhole,
  Mic,
  Palette,
  Trophy,
  type LucideIcon,
} from 'lucide-react';
import { hexToRgb, type Character, type TriviaFact } from '../data/characters';

const EASE = [0.16, 1, 0.3, 1] as const;

function iconFor(category: string): LucideIcon {
  const c = category.toLowerCase();
  if (c.includes('design')) return Palette;
  if (c.includes('voice')) return Mic;
  if (c.includes('fan')) return Trophy;
  if (c.includes('production')) return Film;
  if (c.includes('spoiler')) return LockKeyhole;
  if (c.includes('hidden')) return Eye;
  return Lightbulb;
}

type FactCardProps = {
  fact: TriviaFact;
  character: Character;
  index: number;
  className?: string;
};

export function FactCard({ fact, character, index, className = '' }: FactCardProps) {
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const panelId = useId();
  const Icon = iconFor(fact.category);

  const toggle = () => {
    if (open && fact.spoiler) setRevealed(false);
    setOpen(!open);
  };

  const style = {
    '--accent': character.palette.accent,
    '--accent-rgb': hexToRgb(character.palette.accent),
    '--accent2': character.palette.accent2,
    '--accent2-rgb': hexToRgb(character.palette.accent2),
    '--accent3': character.palette.accent3,
  } as CSSProperties;

  return (
    <article
      className={`fact ${fact.spoiler ? 'fact--spoiler' : ''} ${open ? 'is-open' : ''} ${revealed ? 'is-revealed' : ''} ${className}`.trim()}
      style={style}
    >
      <span className="fact__watermark jp" aria-hidden="true">
        {character.kanji}
      </span>

      <h3 className="fact__heading">
        <button
          type="button"
          className="fact__toggle"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={toggle}
        >
          <span className="fact__top">
            <span className="fact__meta">
              <span className="fact__icon">
                <Icon size={13} strokeWidth={2} />
              </span>
              {fact.category}
            </span>
            <span className="fact__index">{String(index + 1).padStart(2, '0')}</span>
          </span>
          <span className="fact__title-row">
            <span className="fact__title">{fact.title}</span>
            <span className="fact__chevron" aria-hidden="true">
              <ChevronDown size={17} strokeWidth={2} />
            </span>
          </span>
          {!open && (
            <span className="fact__hint">
              {fact.spoiler ? 'Spoiler card · click to open the vault' : 'Read the story behind the story'}
            </span>
          )}
        </button>
      </h3>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={panelId}
            className="fact__panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.38, ease: EASE }}
          >
            <div className="fact__panel-inner">
              {fact.spoiler && !revealed ? (
                <div className="fact__gate">
                  <div className="fact__gate-copy">
                    <span className="fact__gate-icon">
                      <LockKeyhole size={16} strokeWidth={1.9} />
                    </span>
                    <div>
                      <strong>Spoiler ahead</strong>
                      <p>
                        This card reveals a turning point from {character.animeFull}. Open it only if you want to know.
                      </p>
                    </div>
                  </div>
                  <button type="button" className="fact__reveal" onClick={() => setRevealed(true)}>
                    <Eye size={14} strokeWidth={2} />
                    Reveal spoiler
                  </button>
                </div>
              ) : (
                <>
                  <p className="fact__body">{fact.body}</p>
                  {fact.spoiler && (
                    <button type="button" className="fact__rehide" onClick={() => setRevealed(false)}>
                      <EyeOff size={13} strokeWidth={1.9} />
                      Hide spoiler again
                    </button>
                  )}
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </article>
  );
}
