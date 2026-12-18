import { useEffect, useState } from 'react';
import { SEASON_ORDER, SEASONS, SeasonId } from '../utils/season';
import { Icon } from './Icon';

interface HeaderProps {
  season: SeasonId;
  onSeasonChange: (season: SeasonId) => void;
  animationsEnabled: boolean;
  onToggleAnimations: () => void;
}

const NAV_LINKS = [
  { href: '#coaster-experience', label: '3D Ride' },
  { href: '#rides', label: 'Rides' },
  { href: '#events', label: 'Events' },
  { href: '#passes', label: 'Passes' },
  { href: '#location', label: 'Visit' },
];

export function Header({
  season,
  onSeasonChange,
  animationsEnabled,
  onToggleAnimations,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const seasonConfig = SEASONS[season];

  const cycleSeason = () => {
    const nextIdx = (SEASON_ORDER.indexOf(season) + 1) % SEASON_ORDER.length;
    onSeasonChange(SEASON_ORDER[nextIdx]);
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#031124]/95 backdrop-blur-xl border-b border-white/10 shadow-lg'
          : 'bg-gradient-to-b from-[#031124]/90 to-transparent border-b border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3 sm:gap-6">
        <a
          href="#top"
          className="flex items-center gap-2.5 sm:gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold rounded-lg min-w-0"
        >
          <img
            src="/logo.png"
            alt="Blue Sky Theme Park and Events Center emblem"
            className="w-9 h-9 sm:w-11 sm:h-11 rounded-full object-cover ring-2 ring-accent-gold/60 shrink-0 shadow-md"
          />
          <div className="flex flex-col min-w-0">
            <span className="font-headline text-title-md sm:text-title-lg text-white leading-none tracking-wide truncate">
              Blue Sky
            </span>
            <span className="hidden sm:block font-label text-label-sm text-accent-sky whitespace-nowrap">
              Theme Park &amp; Events Center
            </span>
          </div>
        </a>

        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-5 xl:gap-7">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="font-label text-label-lg text-white/85 hover:text-accent-gold whitespace-nowrap transition-colors duration-state-change"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleAnimations}
            aria-pressed={animationsEnabled}
            title={
              animationsEnabled
                ? '3D & Animations ON — click to switch to Lite Mode for low-spec devices'
                : 'Lite Mode active (3D & Animations OFF) — click to enable 3D effects'
            }
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono text-label-sm transition-colors duration-state-change ${
              animationsEnabled
                ? 'bg-accent-sky/15 border-accent-sky/40 text-accent-sky hover:bg-accent-sky/25'
                : 'bg-white/10 border-white/25 text-white/80 hover:text-white'
            }`}
          >
            <Icon name={animationsEnabled ? 'motion_photos_on' : 'motion_photos_off'} size={15} />
            <span>{animationsEnabled ? '3D On' : 'Lite'}</span>
          </button>

          <button
            type="button"
            onClick={cycleSeason}
            title={`Active season: ${seasonConfig.label} (click to switch season)`}
            className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-mono text-label-sm transition-colors duration-state-change hover:brightness-110 ${seasonConfig.accentBadgeClass}`}
          >
            <Icon name={seasonConfig.icon} size={15} />
            <span>{seasonConfig.shortLabel}</span>
          </button>

          <a
            href="#passes"
            className="hidden sm:inline-flex btn-sheen items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-lg shadow-light-secondary/30 hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-gold transition-all duration-state-change shrink-0"
          >
            <Icon name="confirmation_number" size={16} />
            <span>Book Passes</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
            className="lg:hidden w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-white/10 border border-white/15 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
          >
            <Icon name={mobileOpen ? 'close' : 'menu'} size={18} />
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-[#031124]/95 backdrop-blur-xl border-b border-white/10 px-6 py-5 flex flex-col gap-4">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="font-label text-title-md text-white/90 hover:text-accent-gold py-1 transition-colors"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-3 border-t border-white/10 flex items-center gap-2.5">
            <button
              type="button"
              onClick={cycleSeason}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border font-mono text-label-sm ${seasonConfig.accentBadgeClass}`}
            >
              <Icon name={seasonConfig.icon} size={15} />
              <span>Season: {seasonConfig.shortLabel}</span>
            </button>
            <a
              href="#passes"
              onClick={() => setMobileOpen(false)}
              className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-secondary text-white font-label text-label-sm"
            >
              <Icon name="confirmation_number" size={15} />
              <span>Book Passes</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
