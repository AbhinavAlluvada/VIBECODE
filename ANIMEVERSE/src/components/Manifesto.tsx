import { motion } from 'framer-motion';
import { LogoMark } from './LogoMark';

const EASE = [0.16, 1, 0.3, 1] as const;

const pillars = [
  {
    num: '01',
    title: 'Living portraits',
    text: 'Each heroine is painted in light — breath, hair, cloth and drifting dust tuned to her temperament, not a loop played on repeat.',
  },
  {
    num: '02',
    title: 'A world per palette',
    text: 'Sunlit pink, snow-quiet blue, velvet crimson — every stage and every dossier takes its colours straight from her story.',
  },
  {
    num: '03',
    title: 'Details worth staying for',
    text: 'Platform scores, production lore and hidden fan stories sit beside the art, so wonder always has somewhere deeper to go.',
  },
];

export function Manifesto() {
  return (
    <section id="manifesto" className="manifesto" aria-labelledby="manifesto-title">
      <div className="manifesto__decor" aria-hidden="true">
        <div className="manifesto__orbit manifesto__orbit--a" />
        <div className="manifesto__orbit manifesto__orbit--b" />
        <div className="manifesto__star">
          <LogoMark size={34} />
        </div>
        <span className="manifesto__kanji jp">夢</span>
      </div>

      <div className="manifesto__inner">
        <motion.span
          className="eyebrow"
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: EASE }}
        >
          Why Animeverse
        </motion.span>

        <motion.h2
          id="manifesto-title"
          className="manifesto__title"
          initial={{ opacity: 0, y: 34 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.95, ease: EASE, delay: 0.05 }}
        >
          Some characters don’t stay on screen.
          <br />
          <em>They move in and stay.</em>
        </motion.h2>

        <motion.p
          className="manifesto__lead"
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, ease: EASE, delay: 0.14 }}
        >
          ANIMEVERSE is a love letter to the heroines who made us laugh, cry, and believe in something bigger — now
          rebuilt as a cinematic atlas. No endless walls of thumbnails: eight unforgettable souls, each with a living
          stage, a full dossier and a few secrets worth leaning in for.
        </motion.p>

        <div className="manifesto__pillars">
          {pillars.map((p, i) => (
            <motion.div
              className="pillar"
              key={p.num}
              initial={{ opacity: 0, y: 28 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.8, ease: EASE, delay: 0.1 + i * 0.09 }}
            >
              <span className="pillar__num">{p.num}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
