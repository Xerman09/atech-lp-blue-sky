import { BookingTab, EVENT_GUEST_RANGES, EVENTS_IMAGE } from '../data/parkData';
import { Icon } from './Icon';

interface EventsSectionProps {
  onSelectBookingTab: (tab: BookingTab) => void;
  onSelectEventPackage: (guestRange: string) => void;
}

const VENUE_SPECS = [
  { value: '800+', label: 'Seated banquet capacity' },
  { value: 'Mon–Sun', label: 'Flexible private bookings' },
  { value: 'Full AV', label: 'Concert lighting & sound' },
  { value: 'VIP', label: 'Theme-park bundle access' },
];

const EVENT_PACKAGES = [
  {
    name: 'Intimate Celebration',
    guestRange: EVENT_GUEST_RANGES[0],
    idealFor: 'Debuts, Birthdays & Family Reunions',
    perks: ['Air-conditioned pavilion zone', 'Standard stage & sound setup', 'Dedicated BYB Metro parking'],
  },
  {
    name: 'Grand Banquet',
    guestRange: EVENT_GUEST_RANGES[1],
    idealFor: 'Weddings, Graduations & Corporate Summits',
    perks: ['Expanded banquet floor layout', 'Full concert lighting & LED audio', 'Optional theme-park ride bundles'],
    featured: true,
  },
  {
    name: 'Full Pavilion & Concert',
    guestRange: EVENT_GUEST_RANGES[2],
    idealFor: 'Concerts, Civic Festivals & Major Galas',
    perks: ['Exclusive 800-seat full pavilion', 'Pro concert stage & backstage access', 'VIP park gate coordination'],
  },
];

export function EventsSection({ onSelectBookingTab, onSelectEventPackage }: EventsSectionProps) {
  return (
    <section
      id="events"
      className="relative bg-[#031124]/80 text-white overflow-hidden border-y border-white/10 scroll-mt-20 sm:scroll-mt-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(243,162,87,0.16),transparent_50%),radial-gradient(circle_at_15%_85%,rgba(129,169,221,0.14),transparent_45%)]"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-6 py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
        <div className="lg:col-span-7 relative">
          <div className="rounded-xl overflow-hidden shadow-2xl border border-white/15">
            <img
              src={EVENTS_IMAGE}
              alt="Blue Sky Events Center grand pavilion set up for a celebration"
              loading="lazy"
              decoding="async"
              className="w-full aspect-[16/10] sm:aspect-auto sm:h-[420px] object-cover hover:scale-[1.02] transition-transform duration-700"
            />
          </div>

          {/* Floating Architectural Tag (stacks inline on mobile, floats on sm+) */}
          <div className="mt-3 sm:mt-0 flex items-center gap-3 sm:absolute sm:-bottom-5 sm:left-6 rounded-xl bg-[#00274A]/95 border border-white/15 px-4 py-3 sm:px-5 sm:py-3.5 shadow-xl">
            <Icon name="workspace_premium" size={24} className="text-accent-gold" />
            <div>
              <p className="font-title text-title-md text-white leading-tight">
                Climate-Controlled Grand Pavilion
              </p>
              <p className="text-label-sm text-accent-sky">
                Weddings · Concerts · Corporate Summits
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <span className="px-3.5 py-1 rounded-md bg-accent-gold/15 border border-accent-gold/30 text-accent-gold font-mono text-label-sm uppercase tracking-wider w-fit">
              Blue Sky Events Center
            </span>
            <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-white text-balance">
              A Grand Stage for Every Milestone
            </h2>
            <p className="text-body-md text-white/80 text-pretty">
              Whether you are planning an 800-guest concert, school recognition night, corporate
              summit, or wedding reception, our climate-controlled pavilion pairs full AV production
              with seamless theme-park access.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5">
            {VENUE_SPECS.map((spec) => (
              <div
                key={spec.label}
                className="p-4 rounded-xl bg-[#031124]/85 sm:bg-white/5 sm:backdrop-blur-md border border-white/15"
              >
                <span className="font-mono text-title-lg text-accent-gold tabular-nums block">
                  {spec.value}
                </span>
                <span className="text-body-sm text-white/75">{spec.label}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <a
              href="#passes"
              onClick={() => onSelectBookingTab('events')}
              className="btn-sheen inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-accent-gold text-light-primary font-label text-label-lg shadow-lg shadow-accent-gold/25 hover:brightness-105 transition-all duration-state-change"
            >
              <Icon name="event_available" size={20} />
              <span>Request Venue Quote</span>
            </a>
          </div>
        </div>
      </div>

      {/* 3 Structured Events Center Package Tiers */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
          {EVENT_PACKAGES.map((pkg) => (
            <article
              key={pkg.name}
              className={`h-full p-6 rounded-xl border flex flex-col gap-4 shadow-xl ${
                pkg.featured
                  ? 'bg-[#0A3D6B]/80 border-accent-gold/60 ring-1 ring-accent-gold/35'
                  : 'bg-[#031124]/90 border-white/15'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-title text-title-lg text-white leading-snug">{pkg.name}</h3>
                  <p className="font-mono text-label-sm text-accent-gold mt-0.5">{pkg.guestRange}</p>
                </div>
                {pkg.featured && (
                  <span className="px-2.5 py-0.5 rounded-md bg-accent-gold text-light-primary font-label text-[11px] shrink-0">
                    Popular
                  </span>
                )}
              </div>
              <p className="text-body-sm text-accent-sky">{pkg.idealFor}</p>
              <ul className="flex flex-col gap-2 text-body-sm text-slate-200">
                {pkg.perks.map((perk) => (
                  <li key={perk} className="inline-flex items-start gap-2">
                    <Icon name="check_circle" size={16} className="text-accent-gold mt-0.5 shrink-0" />
                    <span>{perk}</span>
                  </li>
                ))}
              </ul>
              <a
                href="#passes"
                onClick={() => onSelectEventPackage(pkg.guestRange)}
                className={`mt-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full font-label text-label-sm transition-all ${
                  pkg.featured
                    ? 'bg-accent-gold text-light-primary hover:brightness-105'
                    : 'bg-white/10 border border-white/20 text-white hover:bg-white/20'
                }`}
              >
                <Icon name="event_available" size={16} />
                <span>Select Package</span>
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
