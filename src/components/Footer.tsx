import { PARK_CONTACT } from '../data/parkData';
import { SEASONS, SeasonId } from '../utils/season';
import { Icon } from './Icon';

interface FooterProps {
  season: SeasonId;
}

export function Footer({ season }: FooterProps) {
  const seasonConfig = SEASONS[season];
  return (
    <footer className="bg-[#031124]/95 text-light-on-primary border-t border-white/10 pb-20 sm:pb-0">
      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Blue Sky Theme Park and Events Center emblem"
              className="w-12 h-12 rounded-full object-cover ring-2 ring-accent-gold/60 shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-headline text-title-lg leading-none">Blue Sky</span>
              <span className="font-label text-label-sm text-accent-sky">
                Theme Park &amp; Events Center
              </span>
            </div>
          </div>
          <p className="text-body-sm text-slate-300 max-w-sm text-pretty">
            {PARK_CONTACT.bio}
          </p>
          <span className="font-mono text-label-sm uppercase tracking-widest text-accent-gold">
            {PARK_CONTACT.tagline} · #SkyIsTheLimit
          </span>
        </div>

        <div className="md:col-span-3 flex flex-col gap-3">
          <h4 className="font-mono text-label-sm uppercase tracking-wider text-accent-gold">
            Explore
          </h4>
          <nav aria-label="Footer navigation" className="flex flex-col gap-2">
            <a
              href="#coaster-experience"
              className="text-body-sm text-white/75 hover:text-white transition-colors"
            >
              3D Star Trails Coaster
            </a>
            <a
              href="#rides"
              className="text-body-sm text-white/75 hover:text-white transition-colors"
            >
              Rides &amp; Snow World
            </a>
            <a
              href="#events"
              className="text-body-sm text-white/75 hover:text-white transition-colors"
            >
              Events Center
            </a>
            <a
              href="#passes"
              className="text-body-sm text-white/75 hover:text-white transition-colors"
            >
              Passes &amp; Estimator
            </a>
          </nav>
        </div>

        <div className="md:col-span-4 flex flex-col gap-3">
          <h4 className="font-mono text-label-sm uppercase tracking-wider text-accent-gold">
            Visit &amp; Contact BYB Metro
          </h4>
          <p className="text-body-sm text-slate-200">{PARK_CONTACT.address}</p>
          <p className="text-body-sm text-accent-sky">Theme Park: {PARK_CONTACT.parkHours}</p>
          <p className="text-body-sm text-slate-300">
            Events Center: {PARK_CONTACT.eventsHours}
          </p>
          <div className="flex flex-col gap-2 pt-1">
            <a
              href={`mailto:${PARK_CONTACT.email}`}
              className="inline-flex items-center gap-2 text-body-sm text-slate-200 hover:text-accent-gold transition-colors w-fit"
            >
              <Icon name="mail" size={16} className="text-accent-gold" />
              <span>{PARK_CONTACT.email}</span>
            </a>
            <a
              href={PARK_CONTACT.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-body-sm text-accent-sky hover:text-white transition-colors w-fit"
            >
              <Icon name="facebook" size={16} />
              <span>Official Facebook Page ↗</span>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-label-sm text-slate-300">
          <p>© {new Date().getFullYear()} Blue Sky Theme Park &amp; Events Center. All rights reserved.</p>
          <p className="font-mono text-accent-gold/90">{seasonConfig.footerGreeting}</p>
        </div>
      </div>
    </footer>
  );
}
