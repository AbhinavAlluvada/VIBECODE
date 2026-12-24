import { characters } from '../data/characters';

type MarqueeProps = {
  variant?: 'titles' | 'names';
  reverse?: boolean;
};

export function Marquee({ variant = 'titles', reverse = false }: MarqueeProps) {
  const items =
    variant === 'titles'
      ? characters.map((c) => c.animeFull)
      : characters.map((c) => c.name);

  const row = (key: string, hidden = false) => (
    <div className="marquee__row" key={key} aria-hidden={hidden || undefined}>
      {items.map((item, i) => (
        <span className="marquee__item" key={`${item}-${i}`}>
          {variant === 'names' ? (
            <>
              <span className="marquee__kanji jp">{characters[i].kanji}</span>
              {item}
            </>
          ) : (
            item
          )}
          <svg className="marquee__star" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 1.5c.8 6 4.5 9.7 10.5 10.5-6 .8-9.7 4.5-10.5 10.5C11.2 16.5 7.5 12.8 1.5 12 7.5 11.2 11.2 7.5 12 1.5Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );

  return (
    <div className={`marquee marquee--${variant} ${reverse ? 'is-reverse' : ''}`} role="presentation">
      <div className="marquee__track">
        {row('a')}
        {row('b', true)}
      </div>
    </div>
  );
}
