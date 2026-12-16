import { useState } from 'react';
import { RIDES, RideCategory } from '../data/parkData';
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
    <section id="rides" className="max-w-7xl mx-auto px-6 py-24 w-full flex flex-col gap-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 p-6 sm:p-8 rounded-2xl bg-[#031124]/85 border border-white/15 shadow-2xl">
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
            className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md"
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
                  className={`px-5 py-2 rounded-full font-label text-label-lg transition-all duration-state-change ${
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

      <div id="rides-grid" className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
        {visibleRides.map((ride) => (
          <article
            key={ride.id}
            className="group h-full flex flex-col rounded-xl bg-white/95 border border-white/30 overflow-hidden shadow-2xl hover:-translate-y-1 transition-all duration-surface-enter"
          >
            <div className="relative h-60 overflow-hidden bg-light-primary">
              <img
                src={ride.image}
                alt={ride.alt}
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

            <div className="p-6 flex flex-col justify-between gap-4 flex-1">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-lg text-light-primary">{ride.name}</h3>
                <p className="text-body-md text-light-on-surface-variant">{ride.description}</p>
              </div>

              <div className="pt-4 border-t border-light-outline-variant/60 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-label-sm text-light-primary">
                  <span className="material-symbols-outlined text-body-md text-accent-gold" aria-hidden="true">
                    verified
                  </span>
                  {ride.specs.highlight}
                </span>
                <button
                  type="button"
                  onClick={() => onTryRide(RIDE_TO_EXPERIENCE[ride.id] ?? 'coaster')}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-sm hover:bg-light-secondary transition-colors duration-state-change shadow-sm shrink-0"
                >
                  <span className="material-symbols-outlined text-body-sm" aria-hidden="true">
                    play_circle
                  </span>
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
