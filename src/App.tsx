import { useState } from 'react';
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

export default function App() {
  const [bookingTab, setBookingTab] = useState<BookingTab>('park');
  const [season, setSeason] = useState<SeasonId>(() => detectCurrentSeason());
  const [coasterProgress, setCoasterProgress] = useState(0);
  const [activeRide, setActiveRide] = useState<ExperienceRideId | null>(null);

  const handleBookFromSimulator = () => {
    setBookingTab('park');
    document.getElementById('passes')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#031124] text-light-on-surface">
      {/* Persistent Site-Wide 3D Rollercoaster Background (pauses while 3D simulator modal is open) */}
      <GlobalRollercoasterBackground
        season={season}
        paused={activeRide !== null}
        onProgressChange={setCoasterProgress}
      />

      {/* Subtle Seasonal Snowfall Overlay */}
      <SeasonalEffects season={season} />

      {/* Main Content Floating Over Live 3D Rollercoaster */}
      <div className="relative z-10 flex-1 flex flex-col">
        <Header season={season} onSeasonChange={setSeason} />
        <main id="top" className="flex-1 flex flex-col">
          <Hero
            season={season}
            onSelectBookingTab={setBookingTab}
            onTryRide={setActiveRide}
          />
          <CoasterScenicWindow progress={coasterProgress} />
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

      {/* Interactive 3D Virtual Ride Simulator Modal */}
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
