import { BookingTab, HERO_IMAGE } from '../data/parkData';
import { SEASONS, SeasonId } from '../utils/season';
import { ExperienceRideId } from './RideExperienceModal';

interface HeroProps {
  season: SeasonId;
  onSelectBookingTab: (tab: BookingTab) => void;
  onTryRide: (rideId: ExperienceRideId) => void;
}

export function Hero({ season, onSelectBookingTab, onTryRide }: HeroProps) {
  const seasonConfig = SEASONS[season];
  const isChristmas = season === 'christmas';
  return (
    <section className="relative min-h-[94vh] bg-gradient-to-b from-[#031124]/65 via-[#031124]/30 to-transparent text-light-on-primary overflow-hidden flex flex-col justify-between pt-28 pb-12">
      {/* Subtle Ferris Wheel Backdrop Feathered Seamlessly Over Live 3D Scene */}
      <img
        src={HERO_IMAGE}
        alt="Blue Sky Theme Park 50-meter Ferris wheel illuminated at twilight"
        className="animate-ken-burns absolute inset-0 w-full h-full object-cover opacity-25 mix-blend-lighten [mask-image:linear-gradient(to_bottom,black_45%,transparent_100%)]"
      />

      {/* Layered Twilight Atmosphere Gradients */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#031124]/70 via-[#00274A]/25 to-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(243,162,87,0.22),transparent_60%)]"
      />

      {/* Hero Core Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 my-auto py-12 flex flex-col items-center text-center gap-7">
        <span
          role="status"
          className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white font-label text-label-sm shadow-lg"
        >
          <span
            className={`w-2 h-2 rounded-full animate-pulse ${
              isChristmas ? 'bg-light-secondary ring-2 ring-accent-gold/70' : 'bg-accent-gold'
            }`}
          />
          <span>
            {seasonConfig.heroBadgePrefix} · Open Fri–Sun · 4:00 PM – 11:00 PM · BYB Metro
          </span>
        </span>

        {isChristmas && (
          <div className="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-light-secondary/20 border border-accent-gold/35 text-[#FFDCC1] font-label text-label-sm backdrop-blur-md">
            <span className="material-symbols-outlined text-body-sm text-accent-gold" aria-hidden="true">
              ac_unit
            </span>
            <span>{seasonConfig.heroSeasonalHint}</span>
          </div>
        )}

        <h1 className="font-headline text-[40px] leading-[46px] sm:text-[64px] sm:leading-[70px] tracking-tight text-white max-w-4xl text-balance drop-shadow-xl">
          Where Pangasinan Comes to{' '}
          <span className="bg-gradient-to-r from-accent-gold via-[#FFDCC1] to-accent-sky bg-clip-text text-transparent">
            Play &amp; Celebrate
          </span>
        </h1>

        <p className="font-body text-body-lg sm:text-[20px] sm:leading-[32px] text-white/85 max-w-2xl text-pretty">
          Soar 50 meters above Bayambang aboard Sola, chill inside Snow World, or
          host unforgettable concerts and milestones at our 800-seat Events Center.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
          <button
            type="button"
            onClick={() => onTryRide('coaster')}
            className="btn-sheen inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-accent-gold text-light-primary font-label text-label-lg shadow-xl shadow-accent-gold/30 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              play_circle
            </span>
            <span>Try Rides in 3D</span>
          </button>

          <a
            href="#passes"
            onClick={() => onSelectBookingTab('park')}
            className="btn-sheen inline-flex items-center justify-center gap-2.5 px-8 py-4 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-xl shadow-light-secondary/35 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold transition-all duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              confirmation_number
            </span>
            <span>Book Park Passes</span>
          </a>

          <a
            href="#passes"
            onClick={() => onSelectBookingTab('events')}
            className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-full border border-white/25 bg-white/10 backdrop-blur-md text-white font-label text-label-lg hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold transition-all duration-state-change"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              celebration
            </span>
            <span>Inquire for Events</span>
          </a>
        </div>

        {/* Floating Mini Trust Metrics */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-5 w-full max-w-3xl">
          {[
            { value: '50m', label: 'Sola Ferris Wheel' },
            { value: '-5°C', label: 'Indoor Snow World' },
            { value: '800+', label: 'Events Pavilion Seats' },
            { value: '67 ha', label: 'BYB Metro Township' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-white/5 backdrop-blur-md border border-white/10 px-4 py-3.5 text-center"
            >
              <span className="font-mono text-title-lg sm:text-headline-md text-accent-gold tabular-nums block">
                {stat.value}
              </span>
              <span className="font-label text-label-sm text-white/75">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Scroll-Down Cue into 3D Rollercoaster */}
      <div className="relative z-10 flex flex-col items-center gap-2 pt-4">
        <a
          href="#coaster-experience"
          className="animate-float-slow inline-flex flex-col items-center gap-1.5 text-white/75 hover:text-accent-gold transition-colors"
        >
          <span className="font-mono text-label-sm tracking-widest uppercase">
            Explore Blue Sky Theme Park &amp; Rides
          </span>
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            keyboard_double_arrow_down
          </span>
        </a>
      </div>
    </section>
  );
}
