import { FormEvent, useState } from 'react';
import {
  BookingTab,
  EVENT_GUEST_RANGES,
  EVENT_TYPES,
  PASS_OPTIONS,
  PassId,
} from '../data/parkData';
import { SEASONS, SeasonId } from '../utils/season';

interface BookingSectionProps {
  season: SeasonId;
  activeTab: BookingTab;
  onTabChange: (tab: BookingTab) => void;
}

const INITIAL_QUANTITIES: Record<PassId, number> = {
  adult: 2,
  kid: 1,
  snow: 3,
};

export function BookingSection({ season, activeTab, onTabChange }: BookingSectionProps) {
  const seasonConfig = SEASONS[season];
  const [quantities, setQuantities] = useState<Record<PassId, number>>(INITIAL_QUANTITIES);
  const [passConfirmation, setPassConfirmation] = useState<string | null>(null);

  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [eventGuests, setEventGuests] = useState(EVENT_GUEST_RANGES[0]);
  const [eventName, setEventName] = useState('');
  const [eventContact, setEventContact] = useState('');
  const [eventConfirmation, setEventConfirmation] = useState<string | null>(null);

  const totalAmount = PASS_OPTIONS.reduce(
    (sum, option) => sum + option.price * quantities[option.id],
    0
  );
  const totalPasses = Object.values(quantities).reduce((sum, count) => sum + count, 0);

  const updateQty = (id: PassId, delta: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, prev[id] + delta),
    }));
    setPassConfirmation(null);
  };

  const confirmPassBooking = () => {
    if (totalPasses === 0) {
      setPassConfirmation('Please select at least one pass to reserve.');
      return;
    }
    setPassConfirmation(
      `Reservation hold created for ${totalPasses} pass${totalPasses > 1 ? 'es' : ''} (Estimated total: ₱${totalAmount.toLocaleString('en-PH')}). Present this estimate at the BYB Metro ticket booth Fri–Sun, 4:00 PM – 11:00 PM.`
    );
  };

  const submitEventInquiry = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setEventConfirmation(
      `Thank you, ${eventName.trim()}! Our Blue Sky Events Center concierge received your inquiry for a ${eventType} (${eventGuests}) and will reach out via ${eventContact.trim()} shortly.`
    );
    setEventName('');
    setEventContact('');
  };

  return (
    <section id="passes" className="max-w-6xl mx-auto px-6 py-24 w-full flex flex-col gap-10">
      <div className="text-center flex flex-col items-center gap-3 p-6 sm:p-8 rounded-2xl bg-[#031124]/65 backdrop-blur-xl border border-white/15 shadow-2xl">
        <span className="font-mono text-label-sm uppercase tracking-widest text-accent-gold">
          Instant Pass Estimator &amp; Concierge
        </span>
        <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-white">
          Plan Your Visit or Book an Event
        </h2>
        <p className="text-body-md text-white/80 max-w-xl">
          Customize your weekend ride passes with live pricing or send a private venue availability
          request directly to our BYB Metro team.
        </p>

        <div className="pt-2">
          <div
            role="tablist"
            aria-label="Booking mode"
            className="inline-flex items-center gap-2 p-1.5 rounded-full bg-white/10 border border-white/15 backdrop-blur-md"
          >
            <button
              type="button"
              role="tab"
              id="tab-park"
              aria-selected={activeTab === 'park'}
              aria-controls="panel-park"
              onClick={() => onTabChange('park')}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-label text-label-lg transition-all duration-state-change ${
                activeTab === 'park'
                  ? 'bg-accent-gold text-light-primary shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                attractions
              </span>
              <span>Park Passes</span>
            </button>
            <button
              type="button"
              role="tab"
              id="tab-events"
              aria-selected={activeTab === 'events'}
              aria-controls="panel-events"
              onClick={() => onTabChange('events')}
              className={`inline-flex items-center gap-2 px-6 py-2.5 rounded-full font-label text-label-lg transition-all duration-state-change ${
                activeTab === 'events'
                  ? 'bg-accent-gold text-light-primary shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                celebration
              </span>
              <span>Events Center</span>
            </button>
          </div>
        </div>
      </div>

      {/* Panel 1: Park Passes */}
      <div
        id="panel-park"
        role="tabpanel"
        aria-labelledby="tab-park"
        hidden={activeTab !== 'park'}
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
      >
        {/* Left: Pass Selector Cards */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          {PASS_OPTIONS.map((option) => (
            <div
              key={option.id}
              className={`relative p-6 rounded-xl bg-white/95 backdrop-blur-xl border transition-all duration-state-change flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${
                option.featured
                  ? 'border-accent-gold ring-2 ring-accent-gold/30 shadow-2xl'
                  : 'border-white/30 shadow-xl'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-title text-title-lg text-light-primary">{option.name}</h3>
                  {option.featured && (
                    <span className="px-2.5 py-0.5 rounded-full bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
                      Most Popular
                    </span>
                  )}
                </div>
                <p className="text-body-sm text-light-on-surface-variant">{option.description}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
                  {option.perks.map((perk) => (
                    <span
                      key={perk}
                      className="inline-flex items-center gap-1 text-label-sm text-light-on-surface-variant"
                    >
                      <span
                        className="material-symbols-outlined text-body-sm text-light-secondary"
                        aria-hidden="true"
                      >
                        check_circle
                      </span>
                      {perk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-light-outline-variant/50">
                <span className="font-mono text-title-lg text-light-secondary tabular-nums">
                  ₱{option.price}
                </span>
                <div className="flex items-center gap-3 bg-light-surface-container-low px-2.5 py-1.5 rounded-full border border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => updateQty(option.id, -1)}
                    aria-label={`Decrease ${option.name} quantity`}
                    className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-primary hover:text-white transition-colors duration-state-change"
                  >
                    -
                  </button>
                  <span className="font-mono text-mono-md tabular-nums w-6 text-center text-light-primary">
                    {quantities[option.id]}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateQty(option.id, 1)}
                    aria-label={`Increase ${option.name} quantity`}
                    className="w-8 h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-primary hover:text-white transition-colors duration-state-change"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right: Digital VIP Boarding Pass Summary */}
        <div className="lg:col-span-5 rounded-xl bg-[#031124] text-white border border-white/10 shadow-2xl overflow-hidden">
          <div className="p-6 bg-gradient-to-r from-[#00274A] to-[#0A3D6B] flex items-center justify-between gap-4">
            <div>
              <span className="font-mono text-[11px] uppercase tracking-widest text-accent-gold block">
                BYB Metro · Weekend Pass
              </span>
              <h3 className="font-headline text-headline-md text-white">Blue Sky Ticket Stub</h3>
            </div>
            <img
              src="/logo.png"
              alt="Blue Sky emblem"
              className="w-10 h-10 rounded-full object-cover ring-2 ring-accent-gold/60"
            />
          </div>

          <div className="p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-2.5">
              {PASS_OPTIONS.map((option) => {
                const count = quantities[option.id];
                if (count === 0) return null;
                return (
                  <div
                    key={option.id}
                    className="flex items-center justify-between text-body-sm text-white/85"
                  >
                    <span>
                      {option.name}{' '}
                      <span className="font-mono text-accent-sky">×{count}</span>
                    </span>
                    <span className="font-mono tabular-nums">
                      ₱{(option.price * count).toLocaleString('en-PH')}
                    </span>
                  </div>
                );
              })}
              {totalPasses === 0 && (
                <p className="text-body-sm text-white/60">No passes selected yet.</p>
              )}
            </div>

            <div className="border-t border-dashed border-white/20 pt-4 flex items-baseline justify-between">
              <div>
                <span className="text-label-sm text-white/65 block">Estimated Weekend Total</span>
                <span className="text-label-sm text-accent-sky">
                  {totalPasses} pass{totalPasses === 1 ? '' : 'es'} selected
                </span>
              </div>
              <span className="font-headline text-headline-lg text-accent-gold tabular-nums">
                ₱{totalAmount.toLocaleString('en-PH')}
              </span>
            </div>

            <div className="p-3.5 rounded-lg bg-white/5 border border-accent-gold/25 flex items-start gap-2.5">
              <span
                className="material-symbols-outlined text-body-lg text-accent-gold shrink-0 mt-0.5"
                aria-hidden="true"
              >
                {seasonConfig.icon}
              </span>
              <div>
                <p className="font-label text-label-sm text-accent-gold">
                  {seasonConfig.bookingBonusTitle}
                </p>
                <p className="text-label-sm text-white/75">{seasonConfig.bookingBonusText}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={confirmPassBooking}
              className="btn-sheen w-full mt-2 inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full bg-light-secondary text-light-on-secondary font-label text-label-lg shadow-lg shadow-light-secondary/35 hover:brightness-110 transition-all duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                confirmation_number
              </span>
              <span>Reserve Weekend Passes</span>
            </button>

            <p className="text-center text-label-sm text-white/55">
              Pay at BYB Metro Gate · Free cancellation anytime
            </p>

            {passConfirmation && (
              <p
                role="status"
                className="p-4 rounded-lg bg-accent-gold/15 border border-accent-gold/30 text-[#FFDCC1] text-body-sm font-label"
              >
                {passConfirmation}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Panel 2: Events Center Inquiry */}
      <div
        id="panel-events"
        role="tabpanel"
        aria-labelledby="tab-events"
        hidden={activeTab !== 'events'}
        className="rounded-xl bg-white/95 backdrop-blur-xl border border-white/30 p-8 shadow-2xl"
      >
        <form onSubmit={submitEventInquiry} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label htmlFor="event-type" className="font-label text-label-lg text-light-primary">
              Event Type
            </label>
            <select
              id="event-type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="event-guests" className="font-label text-label-lg text-light-primary">
              Estimated Guests
            </label>
            <select
              id="event-guests"
              value={eventGuests}
              onChange={(e) => setEventGuests(e.target.value)}
              className="rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            >
              {EVENT_GUEST_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="event-name" className="font-label text-label-lg text-light-primary">
              Contact Name
            </label>
            <input
              id="event-name"
              type="text"
              required
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g. Marco Villanueva"
              className="rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor="event-contact" className="font-label text-label-lg text-light-primary">
              Mobile Number or Email
            </label>
            <input
              id="event-contact"
              type="text"
              required
              value={eventContact}
              onChange={(e) => setEventContact(e.target.value)}
              placeholder="e.g. 0917 555 0192"
              className="rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            />
          </div>
          <div className="md:col-span-2 flex items-center justify-end pt-2">
            <button
              type="submit"
              className="btn-sheen inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-lg hover:bg-light-primary-container transition-all duration-state-change"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                send
              </span>
              <span>Send Events Inquiry</span>
            </button>
          </div>
        </form>

        {eventConfirmation && (
          <p
            role="status"
            className="mt-5 p-4 rounded-lg bg-light-tertiary-container text-light-on-tertiary-container text-body-md font-label"
          >
            {eventConfirmation}
          </p>
        )}
      </div>
    </section>
  );
}
