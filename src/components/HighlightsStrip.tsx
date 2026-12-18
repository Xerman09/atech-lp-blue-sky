import { Icon } from './Icon';
import { ExperienceRideId } from './RideExperienceModal';

interface HighlightsStripProps {
  onTryRide: (rideId: ExperienceRideId) => void;
}

const HIGHLIGHTS = [
  {
    icon: 'attractions',
    title: 'Sola · 50m Ferris Wheel',
    subtitle: 'Plus Star Trails, Pirate Ship & Snow World',
    iconBg: 'bg-light-primary-container text-light-on-primary-container',
    actionLabel: 'Ride 3D',
    actionKind: 'ride' as const,
  },
  {
    icon: 'celebration',
    title: '800-Seat Events Center',
    subtitle: 'Open all week for private & civic events',
    iconBg: 'bg-light-secondary-container text-light-on-secondary-container',
    actionLabel: 'View Venue',
    actionHref: '#events',
    actionKind: 'link' as const,
  },
  {
    icon: 'location_on',
    title: 'BYB Metro, Brgy. Bani',
    subtitle: '10 mins from St. Vincent Ferrer Statue',
    iconBg: 'bg-light-tertiary-container text-light-on-tertiary-container',
    actionLabel: 'Directions',
    actionHref: '#location',
    actionKind: 'link' as const,
  },
] as const;

export function HighlightsStrip({ onTryRide }: HighlightsStripProps) {
  return (
    <section className="relative z-20 bg-[#031124]/90 border-y border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-stretch">
        {HIGHLIGHTS.map((item) => (
          <div
            key={item.title}
            className="group h-full flex items-center justify-between gap-4 p-5 rounded-xl bg-white/95 border border-white/30 shadow-xl hover:-translate-y-0.5 transition-all duration-surface-enter"
          >
            <div className="flex items-center gap-4 min-w-0">
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-xl ${item.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-surface-enter`}
              >
                <Icon name={item.icon} size={24} />
              </div>
              <div className="min-w-0">
                <h2 className="font-title text-title-md text-light-primary leading-snug">
                  {item.title}
                </h2>
                <p className="text-body-sm text-light-on-surface-variant">{item.subtitle}</p>
              </div>
            </div>
            {item.actionKind === 'ride' ? (
              <button
                type="button"
                onClick={() => onTryRide('ferris-wheel')}
                className="px-3.5 py-2 rounded-full bg-light-primary text-white font-label text-label-sm hover:bg-light-secondary transition-colors shrink-0 whitespace-nowrap"
              >
                {item.actionLabel}
              </button>
            ) : (
              <a
                href={item.actionHref}
                className="px-3.5 py-2 rounded-full bg-light-surface-container-high text-light-primary font-label text-label-sm hover:bg-light-primary hover:text-white transition-colors shrink-0 whitespace-nowrap"
              >
                {item.actionLabel}
              </a>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
