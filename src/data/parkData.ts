export type RideCategory = 'all' | 'thrill' | 'family';
export type BookingTab = 'park' | 'events';
export type PassId = 'adult' | 'kid' | 'snow';

export interface RideItem {
  id: string;
  name: string;
  category: Exclude<RideCategory, 'all'>;
  badge: string;
  badgeStyle: 'secondary' | 'tertiary';
  description: string;
  image: string;
  alt: string;
  specs: {
    intensity: string;
    highlight: string;
  };
}

export interface PassOption {
  id: PassId;
  name: string;
  price: number;
  description: string;
  perks: string[];
  defaultQty: number;
  featured?: boolean;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export const HERO_IMAGE = '/images/hero-ferris.jpg';

export const EVENTS_IMAGE = '/images/events-pavilion.jpg';

export const PARK_CONTACT = {
  name: 'Blue Sky Theme Park & Events Center',
  tagline: 'Sky is the Limit!',
  bio: 'Discover a world-class theme park, attraction, and events center located in the heart of Bayambang, Pangasinan.',
  address: 'BYB Metro, Brgy. Bani, Bayambang, Pangasinan, Philippines',
  email: 'bybbluesky.marketing@gmail.com',
  facebookUrl:
    'https://www.facebook.com/p/Blue-Sky-Theme-Park-and-Events-Center-61581526534101/',
  facebookHandle: 'Blue Sky Theme Park and Events Center',
  parkHours: 'Friday – Sunday · 4:00 PM – 11:00 PM',
  eventsHours: 'Monday – Sunday (Private Reservations)',
  amenities: 'Dedicated parking, BYB Metro dining, and QUBE Smart Lockers on-site',
} as const;

export const RIDES: RideItem[] = [
  {
    id: 'skyline-coaster',
    name: 'Star Trails',
    category: 'thrill',
    badge: 'Thrill',
    badgeStyle: 'secondary',
    description:
      "Crisp banked turns and breezy drops over the BYB Metro skyline—Bayambang's signature family steel coaster.",
    image: '/images/ride-coaster.jpg',
    alt: 'Star Trails Roller Coaster curving against blue sky',
    specs: {
      intensity: 'High Thrill · 72 km/h',
      highlight: 'Banked Twilight Loop',
    },
  },
  {
    id: 'snow-world',
    name: 'Snow World',
    category: 'family',
    badge: 'All Ages',
    badgeStyle: 'tertiary',
    description:
      'Step out of the Pangasinan heat into real frosted pines, glowing ice arches, and indoor snow play.',
    image: '/images/ride-snow.jpg',
    alt: 'Indoor Snow World with snow-dusted pines and ice arch',
    specs: {
      intensity: 'Family · -5°C Indoor',
      highlight: 'Thermal Jackets Included',
    },
  },
  {
    id: 'pirate-ship',
    name: 'Pirate Ship & Rainbow Drop',
    category: 'thrill',
    badge: 'High Thrill',
    badgeStyle: 'secondary',
    description:
      'Brave the 40-seat swinging galleon and our 23-meter Rainbow Drop free-fall tower lit up after sunset.',
    image: '/images/ride-pirate.jpg',
    alt: '40-seat Pirate Ship swing ride at golden hour',
    specs: {
      intensity: 'Extreme · 23m Drop',
      highlight: '40-Seat Galleon Swing',
    },
  },
  {
    id: 'space-bumpers',
    name: 'Space Bumpers',
    category: 'family',
    badge: 'Family Fun',
    badgeStyle: 'tertiary',
    description:
      'Pilot your own neon-lit bumper craft inside our starlight arena—dodge, drift, and bump friends of all ages.',
    image: '/images/ride-bumpers.jpg',
    alt: 'Illuminated neon Space Bumpers attraction at night',
    specs: {
      intensity: 'All Ages · Neon Arena',
      highlight: 'Interactive Bumper Cars',
    },
  },
  {
    id: 'grand-carousel',
    name: 'Grand Carousel',
    category: 'family',
    badge: 'Classic',
    badgeStyle: 'tertiary',
    description:
      'Glide under thousands of warm golden canopy lights aboard hand-painted galloping horses in the heart of BYB Metro.',
    image: '/images/ride-carousel.jpg',
    alt: 'Illuminated Grand Carousel glowing at twilight',
    specs: {
      intensity: 'All Ages · Classic',
      highlight: 'Illuminated Royal Canopy',
    },
  },
  {
    id: 'byb-express',
    name: 'BYB Express',
    category: 'family',
    badge: 'Scenic Tour',
    badgeStyle: 'tertiary',
    description:
      'Board our classic open-air park locomotive for a relaxing twilight loop around the entire Blue Sky Theme Park & BYB Metro grounds.',
    image: '/images/ride-train.jpg',
    alt: 'BYB Express scenic theme park locomotive train',
    specs: {
      intensity: 'All Ages · Full Loop',
      highlight: 'Grand Park Tour',
    },
  },
  {
    id: 'loop-express',
    name: 'Loop Express',
    category: 'family',
    badge: 'Kids & Family',
    badgeStyle: 'tertiary',
    description:
      'Cruise along an elevated royal-blue deck track in colorful mini-jeeps and convoy trucks built for kids and families.',
    image: '/images/ride-loop-express.jpg',
    alt: 'Loop Express elevated mini-jeep and convoy truck ride at Blue Sky Theme Park',
    specs: {
      intensity: 'Kids & Family · Deck Loop',
      highlight: 'Mini-Jeeps & Convoy Trucks',
    },
  },
  {
    id: 'spin-racer',
    name: 'Spin Racer',
    category: 'thrill',
    badge: 'High Thrill',
    badgeStyle: 'secondary',
    description:
      'Spin 360 degrees aboard a giant circular disk while rocketing back and forth up our towering crimson-and-gold half-pipe track.',
    image: '/images/ride-spin-racer.png',
    alt: 'Spin Racer half-pipe spinning disk coaster at Blue Sky Theme Park',
    specs: {
      intensity: 'Thrill · 360° Half-Pipe',
      highlight: 'Spinning Disk Coaster',
    },
  },
];

export const PASS_OPTIONS: PassOption[] = [
  {
    id: 'adult',
    name: 'Ride-All-You-Can',
    price: 499,
    description: 'Unlimited outdoor rides & Sola (50m Wheel)',
    perks: ['All thrill & family rides', 'Sola (50m Ferris Wheel)', 'Priority gate wristband'],
    defaultQty: 2,
    featured: true,
  },
  {
    id: 'kid',
    name: 'Kids / Senior Pass',
    price: 349,
    description: 'Park entry & all family attractions',
    perks: ['Full park promenade access', 'Family rides & carousel', 'Senior / PWD friendly'],
    defaultQty: 1,
  },
  {
    id: 'snow',
    name: 'Snow World Entry',
    price: 199,
    description: '45-minute indoor winter experience',
    perks: ['Real indoor snowfall', 'Complimentary thermal jacket', 'Ice arch photo zones'],
    defaultQty: 3,
  },
];

export const EVENT_TYPES = [
  'Wedding Reception / Debut',
  'School Graduation / Sports Night',
  'Corporate Summit / Team Building',
  'Concert / Community Festival',
];

export const EVENT_GUEST_RANGES = [
  '100 – 250 guests',
  '250 – 500 guests',
  '500 – 800+ guests (Full Pavilion)',
];

export const FAQS: FaqItem[] = [
  {
    question: 'Can we book the Events Center on weekdays?',
    answer:
      'Yes. While public theme park rides operate Friday through Sunday evenings, the Events Center is available Monday through Sunday for private bookings.',
  },
  {
    question: 'Are winter jackets provided for Snow World?',
    answer:
      'Yes, complimentary thermal jackets are included with your Snow World entry pass. Closed-toe shoes and socks are recommended.',
  },
  {
    question: 'Do you offer group or school field-trip rates?',
    answer:
      'Groups of 25 or more qualify for discounted Ride-All-You-Can bundles and reserved Events Center meal areas. Email bybbluesky.marketing@gmail.com or message our official Facebook page for group quotes.',
  },
  {
    question: 'Are lockers available for bags and extra belongings?',
    answer:
      'Yes! QUBE Smart Lockers are available on-site so you can safely store bags and personal items while enjoying the rides.',
  },
];
