import { SeasonId } from '../utils/season';

interface SeasonalEffectsProps {
  season: SeasonId;
}

const SNOWFLAKES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  left: `${(i * 41 + 9) % 100}%`,
  size: 3 + (i % 3) * 1.5,
  duration: `${11 + (i % 6) * 2.4}s`,
  delay: `${-((i * 1.9) % 14)}s`,
  opacity: 0.25 + (i % 4) * 0.1,
}));

export function SeasonalEffects({ season }: SeasonalEffectsProps) {
  if (season !== 'christmas') return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-30 overflow-hidden motion-reduce:hidden"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className="seasonal-snowflake absolute -top-4 rounded-full bg-white will-change-transform"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}
