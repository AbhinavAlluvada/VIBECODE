import type { Character } from '../data/characters';
import { CharacterStage } from './three/CharacterStage';

type WorldSceneProps = {
  character: Character;
};

/** World dossier presentation of the shared living-portrait stage. */
export function WorldScene({ character }: WorldSceneProps) {
  return <CharacterStage character={character} variant="world" />;
}
