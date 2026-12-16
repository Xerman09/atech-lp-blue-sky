import { SeasonId } from '../utils/season';

interface SeasonalEffectsProps {
  season: SeasonId;
}

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 37 + 11) % 100}%`,
  size: 3 + (i % 4) * 1.5,
  duration: `${10 + (i % 7) * 2.2}s`,
  delay: `${-((i * 1.7) % 14)}s`,
  opacity: 0.22 + (i % 5) * 0.1,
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
          className="seasonal-snowflake absolute -top-4 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.85)]"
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
