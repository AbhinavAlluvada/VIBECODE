import { motion } from 'framer-motion';
import { Heart, Sparkles } from 'lucide-react';
import { characters } from '../data/characters';
import { CharacterCard } from './CharacterCard';

const EASE = [0.16, 1, 0.3, 1] as const;

type CollectionProps = {
  onOpenWorld: (id: string) => void;
};

export function Collection({ onOpenWorld }: CollectionProps) {
  return (
    <section id="collection" className="collection" aria-labelledby="collection-title">
      <div className="collection__inner">
        <div className="collection__head">
          <motion.div
            className="collection__title-wrap"
            initial={{ opacity: 0, y: 34 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: EASE }}
          >
            <span className="eyebrow">
              <Sparkles size={14} strokeWidth={1.8} />
              The collection
            </span>
            <h2 id="collection-title" className="section-title">
              Eight worlds.
              <br />
              <em>One universe.</em>
            </h2>
          </motion.div>

          <motion.div
            className="collection__lead"
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.12 }}
          >
            <p>
              From cosplay studios to demon-slaying battlefields — meet eight heroines who turned beloved anime into
              icons. Open a card to step through the looking glass.
            </p>
            <div className="collection__meta">
              <span>
                <strong>08</strong> Legends
              </span>
              <i />
              <span>
                <strong>08</strong> Dossiers
              </span>
              <i />
              <span>
                <strong>40</strong> Curiosities
              </span>
            </div>
          </motion.div>
        </div>

        <div className="collection__grid">
          {characters.map((character, index) => (
            <CharacterCard key={character.id} character={character} index={index} onOpen={onOpenWorld} />
          ))}
        </div>

        <motion.div
          className="collection__note"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: 0.8 }}
        >
          <Heart size={13} strokeWidth={1.8} />
          <span>Every palette, every essence — drawn from the worlds they call home.</span>
        </motion.div>
      </div>
    </section>
  );
}
