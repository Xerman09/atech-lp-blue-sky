import { BookingTab, HERO_IMAGE } from '../data/parkData';
import { SEASONS, SeasonId } from '../utils/season';
import { Icon } from './Icon';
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
    <section className="relative min-h-[88vh] sm:min-h-[94vh] bg-gradient-to-b from-[#031124]/65 via-[#031124]/30 to-transparent text-light-on-primary overflow-hidden flex flex-col justify-between pt-20 pb-8 sm:pt-28 sm:pb-12">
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
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 my-auto py-6 sm:py-12 flex flex-col items-center text-center gap-5 sm:gap-7">
        <span
          role="status"
          className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md bg-white/10 border border-white/20 text-white font-label text-[11px] sm:text-label-sm shadow-lg"
        >
          <span
            className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${
              isChristmas ? 'bg-light-secondary ring-2 ring-accent-gold/70' : 'bg-accent-gold'
            }`}
          />
          <span className="sm:hidden">
            {seasonConfig.heroBadgePrefix} · Fri–Sun 4–11 PM · BYB Metro
          </span>
          <span className="hidden sm:inline">
            {seasonConfig.heroBadgePrefix} · Open Fri–Sun · 4:00 PM – 11:00 PM · BYB Metro
          </span>
        </span>

        {isChristmas && (
          <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-1 rounded-md bg-light-secondary/20 border border-accent-gold/35 text-[#FFDCC1] font-label text-label-sm">
            <Icon name="ac_unit" size={14} className="text-accent-gold" />
            <span>{seasonConfig.heroSeasonalHint}</span>
          </div>
        )}

        <h1 className="font-headline text-[34px] leading-[40px] sm:text-[64px] sm:leading-[70px] tracking-tight text-white max-w-4xl text-balance drop-shadow-xl">
          Where Pangasinan Comes to{' '}
          <span className="bg-gradient-to-r from-accent-gold via-[#FFDCC1] to-accent-sky bg-clip-text text-transparent">
            Play &amp; Celebrate
          </span>
        </h1>

        <p className="font-body text-[15px] leading-[23px] sm:text-[20px] sm:leading-[32px] text-white/85 max-w-2xl text-pretty">
          Soar 50 meters above Bayambang aboard Sola, chill inside Snow World, or
          host unforgettable concerts and milestones at our 800-seat Events Center.
        </p>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-2.5 sm:gap-4 pt-1 sm:pt-2 w-full sm:w-auto">
          <button
            type="button"
            onClick={() => onTryRide('coaster')}
            className="btn-sheen inline-flex items-center justify-center gap-2.5 px-6 py-3.5 sm:px-8 sm:py-4 rounded-full bg-accent-gold text-light-primary font-label text-label-lg shadow-xl shadow-accent-gold/30 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white transition-all duration-state-change"
          >
            <Icon name="play_circle" size={20} />
            <span>Try Rides in 3D</span>
          </button>

          <div className="grid grid-cols-2 sm:contents gap-2.5">
            <a
              href="#passes"
              onClick={() => onSelectBookingTab('park')}
              className="btn-sheen inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-8 sm:py-4 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-sm sm:text-label-lg shadow-xl shadow-light-secondary/35 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold transition-all duration-state-change"
            >
              <Icon name="confirmation_number" size={18} />
              <span>Book Passes</span>
            </a>

            <a
              href="#passes"
              onClick={() => onSelectBookingTab('events')}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 sm:px-7 sm:py-4 rounded-full border border-white/25 bg-white/10 text-white font-label text-label-sm sm:text-label-lg hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold transition-all duration-state-change"
            >
              <Icon name="celebration" size={18} />
              <span>Events</span>
            </a>
          </div>
        </div>

        {/* Floating Mini Trust Metrics */}
        <div className="mt-3 sm:mt-6 grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-5 w-full max-w-3xl">
          {[
            { value: '50m', label: 'Sola Ferris Wheel' },
            { value: '-5°C', label: 'Indoor Snow World' },
            { value: '800+', label: 'Events Pavilion Seats' },
            { value: '67 ha', label: 'BYB Metro Township' },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-xl bg-[#031124]/80 sm:bg-white/5 sm:backdrop-blur-md border border-white/15 px-4 py-3.5 text-center flex flex-col justify-center"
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
          <Icon name="keyboard_double_arrow_down" size={24} />
        </a>
      </div>
    </section>
  );
}
