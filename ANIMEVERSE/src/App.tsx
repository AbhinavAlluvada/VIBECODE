import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { getCharacter } from './data/characters';
import { prefersReducedMotion } from './lib/utils';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Marquee } from './components/Marquee';
import { Collection } from './components/Collection';
import { Ratings } from './components/Ratings';
import { Curiosities } from './components/Curiosities';
import { Manifesto } from './components/Manifesto';
import { Footer } from './components/Footer';
import { CharacterWorld } from './components/CharacterWorld';
import { Intro } from './components/Intro';

function readWorldFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#world\/([\w-]+)/);
  if (!match) return null;
  return getCharacter(match[1])?.id ?? null;
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (readWorldFromHash()) return false;
    if (sessionStorage.getItem('av_intro_seen') === '1') return false;
    return !prefersReducedMotion();
  });
  const [booted, setBooted] = useState(() => !showIntro);
  const [selectedId, setSelectedId] = useState<string | null>(() => readWorldFromHash());

  const selected = selectedId ? getCharacter(selectedId) ?? null : null;

  useEffect(() => {
    const sync = () => setSelectedId(readWorldFromHash());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  }, []);

  useEffect(() => {
    const lock = showIntro || Boolean(selectedId);
    document.body.style.overflow = lock ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [showIntro, selectedId]);

  const handleIntroFinish = useCallback(() => {
    try {
      sessionStorage.setItem('av_intro_seen', '1');
    } catch {
      /* private mode */
    }
    setShowIntro(false);
    setBooted(true);
  }, []);

  const openWorld = useCallback((id: string) => {
    if (!getCharacter(id)) return;
    window.history.pushState({ avWorld: true }, '', `#world/${id}`);
    setSelectedId(id);
  }, []);

  const switchWorld = useCallback((id: string) => {
    if (!getCharacter(id)) return;
    window.history.replaceState(window.history.state, '', `#world/${id}`);
    setSelectedId(id);
  }, []);

  const closeWorld = useCallback(() => {
    const state = window.history.state as { avWorld?: boolean } | null;
    if (state?.avWorld) {
      window.history.back();
    } else {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      setSelectedId(null);
    }
  }, []);

  return (
    <div className="app">
      <Navbar hidden={Boolean(selectedId)} />

      <main id="top">
        <Hero ready={booted} suspended={Boolean(selectedId) || showIntro} onOpenWorld={openWorld} />
        <Marquee variant="titles" />
        <Collection onOpenWorld={openWorld} />
        <Ratings onOpenWorld={openWorld} />
        <Curiosities onOpenWorld={openWorld} />
        <Manifesto />
        <Marquee variant="names" reverse />
      </main>

      <Footer onOpenWorld={openWorld} />

      <AnimatePresence>
        {selected && (
          <CharacterWorld key="world" character={selected} onClose={closeWorld} onSelect={switchWorld} />
        )}
      </AnimatePresence>

      <AnimatePresence>{showIntro && <Intro key="intro" onFinish={handleIntroFinish} />}</AnimatePresence>
    </div>
  );
}
