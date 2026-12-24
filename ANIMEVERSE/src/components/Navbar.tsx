import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDownRight } from 'lucide-react';
import { LogoMark } from './LogoMark';
import { scrollToId } from '../lib/utils';

type NavbarProps = {
  hidden?: boolean;
};

export function Navbar({ hidden = false }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <AnimatePresence>
      {!hidden && (
        <motion.header
          className={`nav ${scrolled ? 'is-scrolled' : ''}`}
          initial={{ y: -80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -80, opacity: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <button
            type="button"
            className="nav__brand"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="ANIMEVERSE — back to top"
          >
            <span className="nav__mark">
              <LogoMark size={22} />
            </span>
            <span className="nav__word">
              ANIME<span>VERSE</span>
            </span>
          </button>

          <nav className="nav__links" aria-label="Primary navigation">
            <button type="button" onClick={() => scrollToId('collection')}>
              <span>Collection</span>
            </button>
            <button type="button" onClick={() => scrollToId('ratings')}>
              <span>Ratings</span>
            </button>
            <button type="button" onClick={() => scrollToId('curiosities')}>
              <span>Curiosities</span>
            </button>
            <button type="button" onClick={() => scrollToId('manifesto')}>
              <span>Manifesto</span>
            </button>
          </nav>

          <div className="nav__right">
            <span className="nav__status">
              <i />
              08 worlds live
            </span>
            <button type="button" className="nav__cta" onClick={() => scrollToId('collection')}>
              Enter the Verse
              <ArrowDownRight size={15} strokeWidth={2.2} />
            </button>
          </div>
        </motion.header>
      )}
    </AnimatePresence>
  );
}
