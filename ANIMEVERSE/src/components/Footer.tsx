import { ArrowUp, ArrowUpRight } from 'lucide-react';
import { characters } from '../data/characters';
import { LogoMark } from './LogoMark';

type FooterProps = {
  onOpenWorld: (id: string) => void;
};

export function Footer({ onOpenWorld }: FooterProps) {
  return (
    <footer className="footer">
      <div className="footer__top">
        <div className="footer__brand">
          <button
            type="button"
            className="footer__logo"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="ANIMEVERSE — back to top"
          >
            <span className="footer__mark">
              <LogoMark size={24} />
            </span>
            <span className="footer__word">
              ANIME<span>VERSE</span>
            </span>
          </button>
          <p>
            A living atlas of the heroines who became a little part of us — with their worlds, their scores and the
            stories behind the stories.
            <br />
            Pick a world. Stay a while.
          </p>
          <div className="footer__pulse" aria-hidden="true">
            <span>
              <strong>08</strong> worlds
            </span>
            <span>
              <strong>40</strong> curiosities
            </span>
            <span>
              <strong>24</strong> platform scores
            </span>
          </div>
        </div>

        <nav className="footer__worlds" aria-label="Character worlds">
          <span className="footer__label">The worlds</span>
          <div className="footer__grid">
            {characters.map((c) => (
              <button key={c.id} type="button" onClick={() => onOpenWorld(c.id)}>
                <span className="jp">{String(c.order).padStart(2, '0')}</span>
                {c.name}
                <ArrowUpRight size={13} strokeWidth={1.8} />
              </button>
            ))}
          </div>
        </nav>
      </div>

      <div className="footer__sources">
        <p>
          <strong>Sources &amp; method.</strong> Community scores are from MyAnimeList, AniList and IMDb (accessed
          December 2026). Editorial lens scores are ANIMEVERSE’s own subjective ratings, not platform data. Production
          notes and curiosities were compiled from Wikipedia and the linked platform pages.
        </p>
      </div>

      <div className="footer__bottom">
        <p className="footer__legal">
          Fan-made concept showcase. All characters, names and artwork belong to their respective creators, studios and
          licensors. No affiliation or endorsement is implied. Artwork is presented for non-commercial tribute.
        </p>
        <div className="footer__meta">
          <span>© 2026 ANIMEVERSE</span>
          <span>Crafted with React Three Fiber &amp; Framer Motion</span>
          <button type="button" className="footer__top-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            Back to top <ArrowUp size={13} />
          </button>
        </div>
      </div>
    </footer>
  );
}
