import type { Character } from '../data/characters';
import { CharacterStage } from './three/CharacterStage';

type HeroSceneProps = {
  character: Character;
  suspended?: boolean;
};

/** Hero presentation of the shared living-portrait stage. */
export function HeroScene({ character, suspended = false }: HeroSceneProps) {
  return <CharacterStage character={character} variant="hero" suspended={suspended} />;
}
