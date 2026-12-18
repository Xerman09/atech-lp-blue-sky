import { lazy, Suspense, useEffect, useState } from 'react';
import { BookingSection } from './components/BookingSection';
import { CoasterScenicWindow } from './components/CoasterScenicWindow';
import { EventsSection } from './components/EventsSection';
import { Footer } from './components/Footer';
import { GlobalRollercoasterBackground } from './components/GlobalRollercoasterBackground';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HighlightsStrip } from './components/HighlightsStrip';
import { Icon } from './components/Icon';
import { LocationFaqSection } from './components/LocationFaqSection';
import { ParkChatbot } from './components/ParkChatbot';
import type { ExperienceRideId } from './components/RideExperienceModal';
import { RidesSection } from './components/RidesSection';
import { SeasonalEffects } from './components/SeasonalEffects';
import { WhatsOnSection } from './components/WhatsOnSection';
import { BookingTab } from './data/parkData';
import { detectCurrentSeason, SeasonId } from './utils/season';

const RideExperienceModal = lazy(() =>
  import('./components/RideExperienceModal').then((m) => ({ default: m.RideExperienceModal }))
);

const ANIMATIONS_STORAGE_KEY = 'blue-sky-animations';

const VALID_RIDE_IDS: ExperienceRideId[] = [
  'coaster',
  'snow-world',
  'pirate-ship',
  'drop-tower',
  'ferris-wheel',
  'space-bumpers',
  'grand-carousel',
  'byb-express',
  'loop-express',
  'spin-racer',
];

function getInitialRideFromUrl(): ExperienceRideId | null {
  if (typeof window === 'undefined') return null;
  const param = new URLSearchParams(window.location.search).get('ride');
  if (param && VALID_RIDE_IDS.includes(param as ExperienceRideId)) {
    return param as ExperienceRideId;
  }
  return null;
}

function getInitialAnimationsPref(): boolean {
  try {
    const saved = window.localStorage.getItem(ANIMATIONS_STORAGE_KEY);
    if (saved === 'off') return false;
    if (saved === 'on') return true;
  } catch {
    // Ignore storage access errors
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    return false;
  }
  return true;
}

export default function App() {
  const [bookingTab, setBookingTab] = useState<BookingTab>('park');
  const [selectedEventGuestRange, setSelectedEventGuestRange] = useState<string | null>(null);
  const [season, setSeason] = useState<SeasonId>(() => detectCurrentSeason());
  const [coasterProgress, setCoasterProgress] = useState(0);
  const [activeRide, setActiveRide] = useState<ExperienceRideId | null>(getInitialRideFromUrl);
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(getInitialAnimationsPref);
  const [showMobileDock, setShowMobileDock] = useState(false);

  // Keep ?ride=<id> URL query param synced for shareable 3D deep links
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    if (activeRide) {
      url.searchParams.set('ride', activeRide);
    } else {
      url.searchParams.delete('ride');
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeRide]);

  useEffect(() => {
    const onScroll = () => setShowMobileDock(window.scrollY > 380);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(ANIMATIONS_STORAGE_KEY, animationsEnabled ? 'on' : 'off');
    } catch {
      // Ignore storage access errors
    }
  }, [animationsEnabled]);

  const handleBookFromSimulator = () => {
    setBookingTab('park');
    document.getElementById('passes')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div
      className={`relative min-h-screen flex flex-col bg-gradient-to-b from-[#031124] via-[#061d3a] to-[#031124] text-light-on-surface ${
        animationsEnabled ? '' : 'lite-mode'
      }`}
    >
      {/* Persistent Site-Wide 3D Rollercoaster Background (unmounted completely in Lite Mode for low-spec phones) */}
      {animationsEnabled && (
        <GlobalRollercoasterBackground
          season={season}
          paused={activeRide !== null}
          onProgressChange={setCoasterProgress}
        />
      )}

      {/* Subtle Seasonal Snowfall Overlay (disabled in Lite Mode) */}
      {animationsEnabled && <SeasonalEffects season={season} />}

      {/* Main Content */}
      <div className="relative z-10 flex-1 flex flex-col">
        <Header
          season={season}
          onSeasonChange={setSeason}
          animationsEnabled={animationsEnabled}
          onToggleAnimations={() => setAnimationsEnabled((prev) => !prev)}
        />
        <main id="top" className="flex-1 flex flex-col">
          <Hero
            season={season}
            onSelectBookingTab={setBookingTab}
            onTryRide={setActiveRide}
          />
          {animationsEnabled && <CoasterScenicWindow progress={coasterProgress} />}
          <HighlightsStrip onTryRide={setActiveRide} />
          <RidesSection onTryRide={setActiveRide} />
          <WhatsOnSection />
          <EventsSection
            onSelectBookingTab={setBookingTab}
            onSelectEventPackage={(guestRange) => {
              setSelectedEventGuestRange(guestRange);
              setBookingTab('events');
            }}
          />
          <BookingSection
            season={season}
            activeTab={bookingTab}
            onTabChange={setBookingTab}
            selectedEventGuestRange={selectedEventGuestRange}
          />
          <LocationFaqSection />
        </main>
        <Footer season={season} />
      </div>

      {/* Mobile-Only Sticky Thumb-Friendly Quick-Action Bar (slides in after scrolling past Hero so buttons never duplicate) */}
      {activeRide === null && (
        <nav
          aria-label="Mobile quick actions"
          className={`sm:hidden fixed bottom-0 inset-x-0 z-40 px-3 pt-2 bg-[#031124]/95 border-t border-white/15 shadow-2xl flex items-center gap-2 transition-all duration-300 ${
            showMobileDock ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 pointer-events-none'
          }`}
          style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
        >
          <button
            type="button"
            onClick={() => setActiveRide('coaster')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-accent-gold text-light-primary font-label text-label-sm shadow-md active:scale-[0.98] transition-transform"
          >
            <Icon name="play_circle" size={16} />
            <span>Try 3D Rides</span>
          </button>
          <a
            href="#passes"
            onClick={() => setBookingTab('park')}
            className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full bg-light-secondary text-white font-label text-label-sm shadow-md active:scale-[0.98] transition-transform"
          >
            <Icon name="confirmation_number" size={16} />
            <span>Book Passes</span>
          </a>
          <a
            href="#rides"
            aria-label="Jump to Rides"
            className="w-10 h-10 rounded-full bg-white/10 border border-white/15 text-white inline-flex items-center justify-center shrink-0 active:scale-[0.96] transition-transform"
          >
            <Icon name="attractions" size={18} />
          </a>
        </nav>
      )}

      {/* Blue Sky Park Concierge Chatbot */}
      <ParkChatbot
        season={season}
        hidden={activeRide !== null}
        mobileDockVisible={showMobileDock}
        onTryRide={setActiveRide}
        onSelectBookingTab={setBookingTab}
      />

      {/* Interactive 3D Virtual Ride Simulator Modal (lazy-loaded on demand for fast mobile 4G load) */}
      {activeRide !== null && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-[#020a16]/95 text-white font-mono text-body-sm">
              Loading 3D Ride Simulator...
            </div>
          }
        >
          <RideExperienceModal
            rideId={activeRide}
            season={season}
            onSelectRide={setActiveRide}
            onClose={() => setActiveRide(null)}
            onBookPasses={handleBookFromSimulator}
          />
        </Suspense>
      )}
    </div>
  );
}
