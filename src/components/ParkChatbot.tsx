import { FormEvent, useEffect, useRef, useState } from 'react';
import { BookingTab, PARK_CONTACT, PASS_OPTIONS } from '../data/parkData';
import { SEASONS, SeasonId } from '../utils/season';
import { Icon } from './Icon';
import { ExperienceRideId } from './RideExperienceModal';

interface ParkChatbotProps {
  season: SeasonId;
  hidden?: boolean;
  mobileDockVisible?: boolean;
  onTryRide: (rideId: ExperienceRideId) => void;
  onSelectBookingTab: (tab: BookingTab) => void;
}

interface ChatAction {
  label: string;
  icon: string;
  kind: 'ride' | 'booking' | 'scroll' | 'external';
  rideId?: ExperienceRideId;
  bookingTab?: BookingTab;
  targetId?: string;
  href?: string;
}

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  actions?: ChatAction[];
}

const QUICK_PROMPTS = [
  'Contact & Facebook',
  'Ticket prices?',
  'Park hours & location',
  'All 10 rides',
  'Snow World info',
  'Book Events Center',
  'Lockers & parking',
];

function buildBotReply(input: string, season: SeasonId): { text: string; actions?: ChatAction[] } {
  const q = input.toLowerCase().trim();
  const seasonInfo = SEASONS[season];

  // Greetings / Tagalog greetings
  if (/^(hi|hello|hey|kumusta|kamusta|good\s*(morning|afternoon|evening)|yo)\b/.test(q)) {
    return {
      text: `Hello and welcome to Blue Sky Theme Park & Events Center! It's currently ${seasonInfo.label}. Ask me about ticket prices, park hours, directions in BYB Metro, Snow World, Events Center bookings, or try any of our 10 rides in 3D.`,
      actions: [
        { label: 'Try Star Trails 3D', icon: 'play_circle', kind: 'ride', rideId: 'coaster' },
        { label: 'Book Passes', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
      ],
    };
  }

  // Thanks
  if (/\b(thank|thanks|salamat|ty)\b/.test(q)) {
    return {
      text: "You're very welcome! Let me know if you'd like to preview another ride in 3D or reserve your weekend passes at BYB Metro.",
    };
  }

  // Specific rides (with 1-tap 3D simulator launch)
  if (/\b(star\s*trails|coaster|roller\s*coaster)\b/.test(q)) {
    return {
      text: 'Star Trails is our signature family steel roller coaster reaching up to 72 km/h with sweeping banked twilight curves over BYB Metro. Included in the Ride-All-You-Can pass (₱499)!',
      actions: [
        { label: 'Ride Star Trails in 3D', icon: 'play_circle', kind: 'ride', rideId: 'coaster' },
        { label: 'Book Passes', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
      ],
    };
  }

  if (/\b(sola|ferris|wheel)\b/.test(q)) {
    return {
      text: 'Sola is our iconic 50-meter illuminated Ferris wheel offering panoramic sunset and twilight views of Bayambang and St. Vincent Ferrer Prayer Park. Included with the ₱499 Ride-All-You-Can pass.',
      actions: [
        { label: 'Ride Sola in 3D', icon: 'play_circle', kind: 'ride', rideId: 'ferris-wheel' },
      ],
    };
  }

  if (/\b(snow|winter|cold|jacket|ice|-5)\b/.test(q)) {
    return {
      text: 'Snow World is our -5°C indoor winter wonderland featuring real snowfall, frosted pines, and glowing ice arches. Entry is ₱199 for 45 minutes — complimentary thermal jackets are included! Closed-toe shoes and socks are recommended.',
      actions: [
        { label: 'Explore Snow World 3D', icon: 'ac_unit', kind: 'ride', rideId: 'snow-world' },
        { label: 'Reserve Snow Pass', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
      ],
    };
  }

  if (/\b(rainbow\s*drop|drop\s*tower|tower|free\s*fall)\b/.test(q)) {
    return {
      text: 'Rainbow Drop is our 23-meter free-fall thrill tower lit up after sunset. You can test both Seat POV and Tower Cam right here in our 3D simulator!',
      actions: [
        { label: 'Try Rainbow Drop 3D', icon: 'vertical_align_bottom', kind: 'ride', rideId: 'drop-tower' },
      ],
    };
  }

  if (/\b(pirate|ship|galleon)\b/.test(q)) {
    return {
      text: 'Our 40-seat Pirate Ship swings high over the central plaza at twilight for big airtime thrills. Hop aboard in 3D below!',
      actions: [
        { label: 'Ride Pirate Ship 3D', icon: 'sailing', kind: 'ride', rideId: 'pirate-ship' },
      ],
    };
  }

  if (/\b(bumper|space\s*bumper)\b/.test(q)) {
    return {
      text: 'Space Bumpers lets all ages pilot neon-lit bumper craft inside our glowing starlight arena — and you can steer it live with touch pads in 3D!',
      actions: [
        { label: 'Drive Space Bumpers 3D', icon: 'sports_motorsports', kind: 'ride', rideId: 'space-bumpers' },
      ],
    };
  }

  if (/\b(carousel|horse|horses)\b/.test(q)) {
    return {
      text: 'The Grand Carousel is a timeless favorite for kids and families, featuring hand-painted galloping horses under a glowing golden canopy.',
      actions: [
        { label: 'Ride Carousel 3D', icon: 'festival', kind: 'ride', rideId: 'grand-carousel' },
      ],
    };
  }

  if (/\b(byb\s*express|train|locomotive)\b/.test(q)) {
    return {
      text: 'BYB Express is our scenic open-air park locomotive that loops around the entire Blue Sky Theme Park and BYB Metro grounds.',
      actions: [
        { label: 'Board BYB Express 3D', icon: 'train', kind: 'ride', rideId: 'byb-express' },
      ],
    };
  }

  if (/\b(loop\s*express|jeep|convoy|truck)\b/.test(q)) {
    return {
      text: 'Loop Express takes kids and families along an elevated royal-blue deck track in colorful mini-jeeps and convoy trucks.',
      actions: [
        { label: 'Drive Loop Express 3D', icon: 'directions_car', kind: 'ride', rideId: 'loop-express' },
      ],
    };
  }

  if (/\b(spin\s*racer|half\s*pipe|disk)\b/.test(q)) {
    return {
      text: 'Spin Racer rockets you back and forth up a towering crimson-and-gold half-pipe while spinning 360°! Try Seat POV or Track Cam in 3D.',
      actions: [
        { label: 'Try Spin Racer 3D', icon: 'cyclone', kind: 'ride', rideId: 'spin-racer' },
      ],
    };
  }

  // Ticket prices / passes (English + Tagalog)
  if (/\b(price|prices|ticket|tickets|pass|passes|cost|fee|rate|rates|magkano|bayad|entrance|group|discount|senior|pwd)\b/.test(q)) {
    const passSummary = PASS_OPTIONS.map((p) => `• ${p.name}: ₱${p.price} (${p.description})`).join('\n');
    return {
      text: `Here are our current Blue Sky passes:\n${passSummary}\n\nGroups of 25+ guests qualify for discounted school & corporate bundles!`,
      actions: [
        { label: 'Book Park Passes', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
      ],
    };
  }

  // Hours & schedule (English + Tagalog)
  if (/\b(hour|hours|open|time|schedule|when|day|days|bukas|oras|weekend|weekday)\b/.test(q)) {
    return {
      text: 'Theme Park Hours: Open Friday to Sunday, 4:00 PM – 11:00 PM (perfect for golden hour & twilight lights!).\n\nEvents Center: Available Monday through Sunday for private bookings.',
      actions: [
        { label: 'Visit & Hours Info', icon: 'schedule', kind: 'scroll', targetId: 'location' },
        { label: 'Book Passes', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
      ],
    };
  }

  // Contact, email, Facebook, Messenger
  if (/\b(contact|email|gmail|facebook|fb|messenger|page|social|message|reach|inquire|call|number|hotline)\b/.test(q)) {
    return {
      text: `You can reach ${PARK_CONTACT.name} directly via:\n• Email: ${PARK_CONTACT.email}\n• Official Facebook Page: ${PARK_CONTACT.facebookHandle}\n• Address: ${PARK_CONTACT.address}\n\n${PARK_CONTACT.tagline} (#SkyIsTheLimit)`,
      actions: [
        {
          label: 'Message on Facebook ↗',
          icon: 'facebook',
          kind: 'external',
          href: PARK_CONTACT.facebookUrl,
        },
        {
          label: 'Email Marketing',
          icon: 'mail',
          kind: 'external',
          href: `mailto:${PARK_CONTACT.email}`,
        },
      ],
    };
  }

  // Lockers & amenities
  if (/\b(locker|lockers|qube|bag|bags|belongings|storage|amenities|food|dining)\b/.test(q)) {
    return {
      text: `On-site amenities at BYB Metro include:\n• QUBE Smart Lockers for safe storage of bags & extra belongings\n• Dedicated township parking for cars & buses\n• BYB Metro food stalls & restaurants`,
      actions: [
        { label: 'View Location & FAQ', icon: 'location_on', kind: 'scroll', targetId: 'location' },
      ],
    };
  }

  // Location, directions, parking (English + Tagalog)
  if (/\b(where|location|address|map|direction|directions|saan|parking|bayambang|ferrer|metro|bani)\b/.test(q)) {
    return {
      text: 'We are located inside the 67-hectare BYB Metro Township along Bani Brgy Rd, Bayambang, Pangasinan — right beside the world-record 50.23m St. Vincent Ferrer Prayer Park statue. Spacious on-site parking is available for cars and tour buses.',
      actions: [
        { label: 'View Location & FAQ', icon: 'location_on', kind: 'scroll', targetId: 'location' },
      ],
    };
  }

  // Events center
  if (/\b(event|events|wedding|debut|concert|graduation|corporate|pavilion|venue|party|birthday|hall|inquire)\b/.test(q)) {
    return {
      text: 'The Blue Sky Events Center is a fully air-conditioned 800-seat pavilion available Mon–Sun for weddings, debuts, school graduations, corporate summits, and concerts — with full stage lighting, sound, and park-side ambiance.',
      actions: [
        { label: 'Inquire for Events', icon: 'celebration', kind: 'booking', bookingTab: 'events' },
      ],
    };
  }

  // Kids / family recommendations
  if (/\b(kid|kids|child|children|family|toddler|bata|gentle)\b/.test(q)) {
    return {
      text: 'Top picks for kids & families:\n• Snow World (-5°C indoor snow play)\n• Grand Carousel\n• Loop Express (mini-jeeps & trucks)\n• BYB Express (scenic park train)\n• Space Bumpers & Sola (50m Wheel)\n\nKids & Senior Passes are ₱349!',
      actions: [
        { label: 'Try Grand Carousel 3D', icon: 'festival', kind: 'ride', rideId: 'grand-carousel' },
        { label: 'Try Loop Express 3D', icon: 'directions_car', kind: 'ride', rideId: 'loop-express' },
      ],
    };
  }

  // All rides / thrill list
  if (/\b(ride|rides|attraction|attractions|thrill|extreme|3d|simulator|try|list)\b/.test(q)) {
    return {
      text: 'We have 10 interactive rides you can preview right now in 3D:\n• Thrill: Star Trails Coaster, Rainbow Drop, Pirate Ship, Spin Racer\n• Iconic & Family: Sola (50m Wheel), Snow World, Space Bumpers, Grand Carousel, BYB Express, Loop Express.',
      actions: [
        { label: 'Launch 3D Simulator', icon: 'play_circle', kind: 'ride', rideId: 'coaster' },
        { label: 'Browse Ride Cards', icon: 'attractions', kind: 'scroll', targetId: 'rides' },
      ],
    };
  }

  // Christmas / seasonal
  if (/\b(christmas|xmas|season|holiday|lights|tree|summer|halloween)\b/.test(q)) {
    return {
      text: `Active Theme: ${seasonInfo.label} — ${seasonInfo.heroSeasonalHint}. You can also switch seasonal themes anytime from the top navigation menu!`,
    };
  }

  // Lag / Lite mode
  if (/\b(lag|laggy|slow|lite|battery|phone|performance)\b/.test(q)) {
    return {
      text: 'Using an older phone or saving battery? Tap the "3D On" button in the top header to switch to Lite Mode — it disables background 3D animations while keeping booking and on-demand 3D rides ready whenever you want them.',
    };
  }

  // Fallback
  return {
    text: "I can help with Blue Sky ticket prices (₱199–₱499), weekend hours (Fri–Sun 4–11 PM), directions to BYB Metro Bayambang, Snow World, our 800-seat Events Center, or launch any of our 10 rides in 3D. Try tapping a quick topic below!",
    actions: [
      { label: 'Try 3D Rides', icon: 'play_circle', kind: 'ride', rideId: 'coaster' },
      { label: 'Book Passes', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
    ],
  };
}

export function ParkChatbot({
  season,
  hidden = false,
  mobileDockVisible = false,
  onTryRide,
  onSelectBookingTab,
}: ParkChatbotProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'bot',
      text: "Hi! I'm Sky, your Blue Sky Theme Park concierge. Ask me about ticket prices, Fri–Sun hours, Snow World, Events Center, or jump straight into a 3D ride!",
      actions: [
        { label: 'Try Rides in 3D', icon: 'play_circle', kind: 'ride', rideId: 'coaster' },
        { label: 'Book Passes', icon: 'confirmation_number', kind: 'booking', bookingTab: 'park' },
      ],
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (open && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, open]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  if (hidden) return null;

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }

    timerRef.current = window.setTimeout(() => {
      const reply = buildBotReply(trimmed, season);
      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          sender: 'bot',
          text: reply.text,
          actions: reply.actions,
        },
      ]);
      setIsTyping(false);
    }, 320);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleAction = (action: ChatAction) => {
    if (action.kind === 'ride' && action.rideId) {
      setOpen(false);
      onTryRide(action.rideId);
    } else if (action.kind === 'booking' && action.bookingTab) {
      setOpen(false);
      onSelectBookingTab(action.bookingTab);
      document.getElementById('passes')?.scrollIntoView({ behavior: 'smooth' });
    } else if (action.kind === 'scroll' && action.targetId) {
      setOpen(false);
      document.getElementById(action.targetId)?.scrollIntoView({ behavior: 'smooth' });
    } else if (action.kind === 'external' && action.href) {
      window.open(action.href, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      {/* Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-label="Blue Sky Concierge Chatbot"
          className="fixed z-50 inset-x-3 bottom-3 sm:inset-x-auto sm:left-4 sm:bottom-20 w-auto sm:w-[380px] h-[76dvh] max-h-[600px] sm:h-[530px] rounded-2xl bg-[#031124]/95 border border-white/20 shadow-2xl flex flex-col overflow-hidden text-white"
        >
          {/* Header */}
          <div className="px-4 py-3 bg-gradient-to-r from-[#0A3D6B] to-[#031124] border-b border-white/15 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-accent-gold text-light-primary flex items-center justify-center shrink-0 shadow-md">
                <Icon name="chat" size={18} />
              </div>
              <div className="min-w-0">
                <h2 className="font-title text-title-md text-white leading-tight truncate">
                  Sky · Park Concierge
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-accent-sky">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  Online · Instant Park Guide
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <Icon name="close" size={16} />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3.5 py-3.5 flex flex-col gap-3 scroll-smooth"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col gap-2 max-w-[88%] ${
                  msg.sender === 'user' ? 'self-end items-end' : 'self-start items-start'
                }`}
              >
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-body-sm leading-relaxed whitespace-pre-line ${
                    msg.sender === 'user'
                      ? 'bg-accent-gold text-light-primary font-semibold rounded-br-sm'
                      : 'bg-white/10 border border-white/10 text-white/95 rounded-bl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actions && msg.actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.actions.map((action) => (
                      <button
                        key={action.label}
                        type="button"
                        onClick={() => handleAction(action)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-sky/20 border border-accent-sky/45 text-white font-label text-label-sm hover:bg-accent-gold hover:text-light-primary hover:border-accent-gold transition-colors"
                      >
                        <Icon name={action.icon} size={14} />
                        <span>{action.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {isTyping && (
              <div className="self-start px-3.5 py-2 rounded-2xl rounded-bl-sm bg-white/10 border border-white/10 text-white/75 font-mono text-[11px]">
                Sky is typing...
              </div>
            )}
          </div>

          {/* Quick Prompt Chips */}
          <div className="px-3 py-2 border-t border-white/10 bg-[#020c1a]/70 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="px-3.5 py-2 sm:py-1.5 rounded-full bg-white/10 border border-white/15 text-white/85 hover:bg-accent-gold hover:text-light-primary hover:border-accent-gold font-label text-[12px] whitespace-nowrap shrink-0 transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="p-2.5 bg-[#020c1a] border-t border-white/15 flex items-center gap-2 shrink-0"
            style={{ paddingBottom: 'max(0.625rem, env(safe-area-inset-bottom))' }}
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about rides, prices, hours..."
              aria-label="Message Blue Sky Concierge"
              className="flex-1 min-w-0 px-3.5 py-2 rounded-full bg-white/10 border border-white/15 text-white placeholder:text-white/50 text-body-sm focus:outline-none focus:border-accent-gold"
            />
            <button
              type="submit"
              disabled={!input.trim()}
              aria-label="Send message"
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full bg-accent-gold text-light-primary disabled:opacity-40 inline-flex items-center justify-center shrink-0 hover:brightness-105 transition-all"
            >
              <Icon name="send" size={16} />
            </button>
          </form>
        </section>
      )}

      {/* Floating Launcher Button (bottom-left on desktop to stay clear of 3D HUD; bottom-right on mobile lifting cleanly above sticky dock) */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Close park chat assistant' : 'Open Blue Sky park chat assistant'}
        aria-expanded={open}
        className={`fixed z-40 right-3 sm:left-4 sm:right-auto inline-flex items-center gap-2 px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-full bg-accent-gold text-light-primary font-label text-label-sm shadow-2xl shadow-accent-gold/30 hover:brightness-105 active:scale-95 transition-all duration-300 ${
          mobileDockVisible ? 'bottom-[74px] sm:bottom-4' : 'bottom-4'
        }`}
      >
        <Icon name={open ? 'close' : 'chat'} size={18} />
        <span className="hidden sm:inline">{open ? 'Close Chat' : 'Ask Blue Sky'}</span>
      </button>
    </>
  );
}
