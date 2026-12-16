export type SeasonId = 'christmas' | 'summer' | 'halloween' | 'classic';

export interface SeasonConfig {
  id: SeasonId;
  label: string;
  shortLabel: string;
  icon: string;
  heroBadgePrefix: string;
  heroSeasonalHint: string;
  bookingBonusTitle: string;
  bookingBonusText: string;
  footerGreeting: string;
  accentBadgeClass: string;
  hasSnowfall: boolean;
}

export const SEASONS: Record<SeasonId, SeasonConfig> = {
  christmas: {
    id: 'christmas',
    label: 'Christmas Season',
    shortLabel: 'Xmas',
    icon: 'ac_unit',
    heroBadgePrefix: 'Christmas at Blue Sky',
    heroSeasonalHint:
      'Holiday Lights, Giant Christmas Tree & Snow World Nightly Glow — Now On',
    bookingBonusTitle: 'Holiday Season Perk',
    bookingBonusText:
      'December pass holders enjoy festive night-lights photo zones & priority Snow World entry.',
    footerGreeting: "Season's Greetings from BYB Metro, Bayambang",
    accentBadgeClass: 'bg-light-secondary/20 border-accent-gold/40 text-[#FFDCC1]',
    hasSnowfall: true,
  },
  summer: {
    id: 'summer',
    label: 'Summer Nights',
    shortLabel: 'Summer',
    icon: 'wb_sunny',
    heroBadgePrefix: 'Summer Escape',
    heroSeasonalHint: 'Beat the Pangasinan Heat Inside -5°C Snow World & Twilight Rides',
    bookingBonusTitle: 'Summer Twilight Perk',
    bookingBonusText:
      'Cool down with bundled Ride-All-You-Can + Snow World passes every weekend.',
    footerGreeting: 'Endless Summer Nights at BYB Metro, Bayambang',
    accentBadgeClass: 'bg-accent-gold/20 border-accent-gold/40 text-accent-gold',
    hasSnowfall: false,
  },
  halloween: {
    id: 'halloween',
    label: 'Spooky Nights',
    shortLabel: 'Halloween',
    icon: 'nights_stay',
    heroBadgePrefix: 'Thrill & Chill Nights',
    heroSeasonalHint: 'After-Dark Coaster Runs & Illuminated Twilight Thrills',
    bookingBonusTitle: 'October After-Dark Perk',
    bookingBonusText:
      'Special twilight coaster lighting and extended evening thrill sessions.',
    footerGreeting: 'Thrilling Autumn Nights at BYB Metro, Bayambang',
    accentBadgeClass: 'bg-light-secondary/25 border-light-secondary/50 text-[#FFDAD3]',
    hasSnowfall: false,
  },
  classic: {
    id: 'classic',
    label: 'Classic Twilight',
    shortLabel: 'Classic',
    icon: 'auto_awesome',
    heroBadgePrefix: 'Weekend Destination',
    heroSeasonalHint: '50m Giant Ferris Wheel · Snow World · 800-Seat Events Pavilion',
    bookingBonusTitle: 'Weekend Group Perk',
    bookingBonusText:
      'Groups of 25+ qualify for special Ride-All-You-Can bundles & Events Center areas.',
    footerGreeting: 'BYB Metro · Bayambang, Pangasinan',
    accentBadgeClass: 'bg-white/10 border-white/20 text-accent-sky',
    hasSnowfall: false,
  },
};

export const SEASON_ORDER: SeasonId[] = ['christmas', 'classic', 'summer', 'halloween'];

/**
 * Automatically detects the active park season based on the current calendar date.
 * - Nov 15 – Jan 6: Christmas Season (Philippines festive holiday window)
 * - Mar 1 – May 31: Summer Nights
 * - Oct 1 – Oct 31: Spooky Nights
 * - Otherwise: Classic Twilight
 */
export function detectCurrentSeason(date: Date = new Date()): SeasonId {
  const month = date.getMonth() + 1; // 1–12
  const day = date.getDate();

  if ((month === 11 && day >= 15) || month === 12 || (month === 1 && day <= 6)) {
    return 'christmas';
  }
  if (month >= 3 && month <= 5) {
    return 'summer';
  }
  if (month === 10) {
    return 'halloween';
  }
  return 'classic';
}
