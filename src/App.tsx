import { useEffect, useState } from 'react';
import { BookingSection } from './components/BookingSection';
import { CoasterScenicWindow } from './components/CoasterScenicWindow';
import { EventsSection } from './components/EventsSection';
import { Footer } from './components/Footer';
import { GlobalRollercoasterBackground } from './components/GlobalRollercoasterBackground';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { HighlightsStrip } from './components/HighlightsStrip';
import { LocationFaqSection } from './components/LocationFaqSection';
import { ExperienceRideId, RideExperienceModal } from './components/RideExperienceModal';
import { RidesSection } from './components/RidesSection';
import { SeasonalEffects } from './components/SeasonalEffects';
import { BookingTab } from './data/parkData';
import { detectCurrentSeason, SeasonId } from './utils/season';

const ANIMATIONS_STORAGE_KEY = 'blue-sky-animations';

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
  const [season, setSeason] = useState<SeasonId>(() => detectCurrentSeason());
  const [coasterProgress, setCoasterProgress] = useState(0);
  const [activeRide, setActiveRide] = useState<ExperienceRideId | null>(null);
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(getInitialAnimationsPref);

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
          <EventsSection onSelectBookingTab={setBookingTab} />
          <BookingSection
            season={season}
            activeTab={bookingTab}
            onTabChange={setBookingTab}
          />
          <LocationFaqSection />
        </main>
        <Footer season={season} />
      </div>

      {/* Interactive 3D Virtual Ride Simulator Modal (still accessible on demand) */}
      <RideExperienceModal
        rideId={activeRide}
        season={season}
        onSelectRide={setActiveRide}
        onClose={() => setActiveRide(null)}
        onBookPasses={handleBookFromSimulator}
      />
    </div>
  );
}
