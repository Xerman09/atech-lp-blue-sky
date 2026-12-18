import { useState } from 'react';
import { RIDES, RideCategory } from '../data/parkData';
import { Icon } from './Icon';
import { ExperienceRideId } from './RideExperienceModal';

interface RidesSectionProps {
  onTryRide: (rideId: ExperienceRideId) => void;
}

const RIDE_TO_EXPERIENCE: Record<string, ExperienceRideId> = {
  'skyline-coaster': 'coaster',
  'snow-world': 'snow-world',
  'pirate-ship': 'pirate-ship',
  'space-bumpers': 'space-bumpers',
  'grand-carousel': 'grand-carousel',
  'byb-express': 'byb-express',
  'loop-express': 'loop-express',
  'spin-racer': 'spin-racer',
};

const RIDE_TABS: { id: RideCategory; label: string }[] = [
  { id: 'all', label: 'All Rides' },
  { id: 'thrill', label: 'Thrill' },
  { id: 'family', label: 'Family & Snow' },
];

export function RidesSection({ onTryRide }: RidesSectionProps) {
  const [selectedCategory, setSelectedCategory] = useState<RideCategory>('all');

  const visibleRides =
    selectedCategory === 'all'
      ? RIDES
      : RIDES.filter((ride) => ride.category === selectedCategory);

  return (
    <section id="rides" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-24 w-full flex flex-col gap-6 sm:gap-12 scroll-mt-20 sm:scroll-mt-24">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 p-5 sm:p-8 rounded-2xl bg-[#031124]/85 border border-white/15 shadow-2xl">
        <div className="flex flex-col gap-3 max-w-2xl">
          <span className="font-mono text-label-sm uppercase tracking-widest text-accent-gold">
            Curated Attractions
          </span>
          <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-white">
            Signature Rides &amp; Attractions
          </h2>
          <p className="text-body-md text-white/80 text-pretty">
            Built for weekend family bonding and adrenaline seekers alike—open every Friday through
            Sunday from 4:00 PM until 11:00 PM.
          </p>
        </div>

        <div>
          <div
            role="tablist"
            aria-label="Filter park rides"
            className="inline-flex items-center gap-1 sm:gap-2 p-1 sm:p-1.5 rounded-full bg-white/10 border border-white/15"
          >
            {RIDE_TABS.map((tab) => {
              const isSelected = selectedCategory === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setSelectedCategory(tab.id)}
                  className={`px-3.5 py-1.5 sm:px-5 sm:py-2 rounded-full font-label text-label-sm sm:text-label-lg whitespace-nowrap transition-all duration-state-change ${
                    isSelected
                      ? 'bg-accent-gold text-light-primary shadow-sm'
                      : 'text-white/80 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Mobile Swipe Hint */}
      <div className="flex md:hidden items-center justify-between px-1 text-white/75 font-mono text-[11px] uppercase tracking-wider">
        <span>{visibleRides.length} Rides Available</span>
        <span className="inline-flex items-center gap-1 text-accent-gold">
          <span>Swipe Cards</span>
          <Icon name="chevron_right" size={14} />
        </span>
      </div>

      <div
        id="rides-grid"
        className="flex md:grid md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 items-stretch overflow-x-auto md:overflow-visible snap-x snap-mandatory no-scrollbar pb-2 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0"
      >
        {visibleRides.map((ride) => (
          <article
            key={ride.id}
            className="group w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center h-full flex flex-col rounded-xl bg-white/95 border border-white/30 overflow-hidden shadow-2xl hover:-translate-y-1 transition-all duration-surface-enter"
          >
            <div className="relative h-60 overflow-hidden bg-light-primary">
              <img
                src={ride.image}
                alt={ride.alt}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#031124]/80 via-transparent to-transparent"
              />
              <div className="absolute top-4 right-4">
                <span
                  className={`px-3 py-1 rounded-full text-label-sm shadow-sm ${
                    ride.badgeStyle === 'secondary'
                      ? 'bg-light-secondary text-light-on-secondary'
                      : 'bg-light-tertiary-container text-light-on-tertiary-container'
                  }`}
                >
                  {ride.badge}
                </span>
              </div>
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                <span className="font-mono text-label-sm text-accent-gold">
                  {ride.specs.intensity}
                </span>
              </div>
            </div>

            <div className="p-6 flex flex-col gap-4 flex-1">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-lg text-light-primary">{ride.name}</h3>
                <p className="text-body-md text-light-on-surface-variant line-clamp-3">
                  {ride.description}
                </p>
              </div>

              <div className="mt-auto pt-4 border-t border-light-outline-variant/60 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-label-sm text-light-primary">
                  <Icon name="verified" size={16} className="text-accent-gold" />
                  {ride.specs.highlight}
                </span>
                <button
                  type="button"
                  onClick={() => onTryRide(RIDE_TO_EXPERIENCE[ride.id] ?? 'coaster')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary transition-colors duration-state-change shadow-sm shrink-0"
                >
                  <Icon name="play_circle" size={15} />
                  <span>Try Ride in 3D</span>
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
