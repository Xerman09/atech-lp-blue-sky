import { PARK_CONTACT, UPCOMING_HAPPENINGS, VISITOR_HIGHLIGHTS } from '../data/parkData';
import { Icon } from './Icon';

export function WhatsOnSection() {
  return (
    <section
      id="whats-on"
      aria-label="What's On at Blue Sky Theme Park"
      className="max-w-7xl mx-auto px-4 sm:px-6 py-16 sm:py-20 w-full flex flex-col gap-10 scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 p-5 sm:p-8 rounded-2xl bg-[#031124]/90 border border-white/15 shadow-2xl">
        <div className="flex flex-col gap-2 max-w-2xl">
          <span className="font-mono text-label-sm uppercase tracking-widest text-accent-gold">
            What&apos;s On · 37K+ Community
          </span>
          <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-white">
            Weekend Happenings &amp; Guest Stories
          </h2>
          <p className="text-body-md text-slate-200 text-pretty">
            From cosplay meet-and-greets and community races to nightly twilight lights, there is
            always something new happening at BYB Metro.
          </p>
        </div>

        <a
          href={PARK_CONTACT.facebookUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#1877F2] text-white font-label text-label-sm hover:brightness-110 transition-all shrink-0 w-fit"
        >
          <Icon name="facebook" size={16} />
          <span>Follow Latest Announcements ↗</span>
        </a>
      </div>

      {/* Upcoming Happenings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {UPCOMING_HAPPENINGS.map((item) => (
          <article
            key={item.id}
            className="h-full p-6 rounded-xl bg-[#031124]/90 border border-white/15 shadow-xl flex flex-col gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-md bg-accent-gold/20 border border-accent-gold/35 text-accent-gold font-mono text-[11px] uppercase tracking-wider">
                {item.tag}
              </span>
              <span className="font-mono text-[11px] text-accent-sky">{item.schedule}</span>
            </div>
            <h3 className="font-title text-title-lg text-white leading-snug">{item.title}</h3>
            <p className="text-body-sm text-slate-300 mt-auto">{item.description}</p>
          </article>
        ))}
      </div>

      {/* Visitor Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-stretch">
        {VISITOR_HIGHLIGHTS.map((review) => (
          <blockquote
            key={review.guest}
            className="h-full p-5 rounded-xl bg-white/95 border border-white/30 shadow-xl flex flex-col justify-between gap-4"
          >
            <p className="text-body-sm text-light-on-surface leading-relaxed">
              &ldquo;{review.quote}&rdquo;
            </p>
            <footer className="pt-3 border-t border-light-outline-variant/50 flex items-center justify-between gap-2">
              <div>
                <p className="font-title text-title-md text-light-primary leading-tight">
                  {review.guest}
                </p>
                <p className="text-label-sm text-light-on-surface-variant">{review.group}</p>
              </div>
              <Icon name="verified" size={18} className="text-accent-gold shrink-0" />
            </footer>
          </blockquote>
        ))}
      </div>
    </section>
  );
}
