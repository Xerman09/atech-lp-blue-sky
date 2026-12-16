import { ExperienceRideId } from './RideExperienceModal';

interface HighlightsStripProps {
  onTryRide: (rideId: ExperienceRideId) => void;
}

const HIGHLIGHTS = [
  {
    icon: 'attractions',
    title: '50m Giant Ferris Wheel',
    subtitle: 'Plus Coaster, Pirate Ship & Snow World',
    iconBg: 'bg-light-primary-container text-light-on-primary-container',
  },
  {
    icon: 'celebration',
    title: '800-Seat Events Center',
    subtitle: 'Open all week for private & civic events',
    iconBg: 'bg-light-secondary-container text-light-on-secondary-container',
  },
  {
    icon: 'location_on',
    title: 'BYB Metro, Brgy. Bani',
    subtitle: '10 mins from St. Vincent Ferrer Statue',
    iconBg: 'bg-light-tertiary-container text-light-on-tertiary-container',
  },
] as const;

export function HighlightsStrip({ onTryRide }: HighlightsStripProps) {
  return (
    <section className="relative z-20 bg-[#031124]/55 backdrop-blur-md border-y border-white/10">
      <div className="max-w-7xl mx-auto px-6 py-10 grid grid-cols-1 md:grid-cols-3 gap-6">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="group flex items-center justify-between gap-4 p-5 rounded-xl bg-white/90 backdrop-blur-xl border border-white/30 shadow-xl hover:-translate-y-0.5 transition-all duration-surface-enter"
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-surface-enter`}
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  {item.icon}
                </span>
              </div>
              <div>
                <h2 className="font-title text-title-md text-light-primary">{item.title}</h2>
                <p className="text-body-sm text-light-on-surface-variant">{item.subtitle}</p>
              </div>
            </div>
            {item.icon === 'attractions' && (
              <button
                type="button"
                onClick={() => onTryRide('ferris-wheel')}
                className="px-3 py-1.5 rounded-full bg-light-primary text-white font-label text-label-sm hover:bg-light-secondary transition-colors shrink-0"
              >
                Ride 3D
              </button>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
