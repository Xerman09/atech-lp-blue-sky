import { BookingTab, EVENTS_IMAGE } from '../data/parkData';
import { Icon } from './Icon';

interface EventsSectionProps {
  onSelectBookingTab: (tab: BookingTab) => void;
}

const VENUE_SPECS = [
  { value: '800+', label: 'Seated banquet capacity' },
  { value: 'Mon–Sun', label: 'Flexible private bookings' },
  { value: 'Full AV', label: 'Concert lighting & sound' },
  { value: 'VIP', label: 'Theme-park bundle access' },
];

export function EventsSection({ onSelectBookingTab }: EventsSectionProps) {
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
    </section>
  );
}
