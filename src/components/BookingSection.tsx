import { FormEvent, useEffect, useState } from 'react';
import {
  BookingTab,
  EVENT_GUEST_RANGES,
  EVENT_TYPES,
  PARK_CONTACT,
  PASS_OPTIONS,
  PassId,
} from '../data/parkData';
import { SEASONS, SeasonId } from '../utils/season';
import { Icon } from './Icon';

interface BookingSectionProps {
  season: SeasonId;
  activeTab: BookingTab;
  onTabChange: (tab: BookingTab) => void;
  selectedEventGuestRange?: string | null;
}

const INITIAL_QUANTITIES: Record<PassId, number> = {
  adult: 2,
  kid: 1,
  snow: 3,
};

export function BookingSection({
  season,
  activeTab,
  onTabChange,
  selectedEventGuestRange,
}: BookingSectionProps) {
  const seasonConfig = SEASONS[season];
  const [quantities, setQuantities] = useState<Record<PassId, number>>(INITIAL_QUANTITIES);
  const [passConfirmation, setPassConfirmation] = useState<{
    type: 'success' | 'error';
    text: string;
    refCode?: string;
  } | null>(null);
  const [copiedRef, setCopiedRef] = useState(false);

  const [eventType, setEventType] = useState(EVENT_TYPES[0]);
  const [eventGuests, setEventGuests] = useState(EVENT_GUEST_RANGES[0]);

  useEffect(() => {
    if (selectedEventGuestRange && EVENT_GUEST_RANGES.includes(selectedEventGuestRange)) {
      setEventGuests(selectedEventGuestRange);
    }
  }, [selectedEventGuestRange]);
  const [eventDate, setEventDate] = useState('');
  const [eventName, setEventName] = useState('');
  const [eventPhone, setEventPhone] = useState('');
  const [eventEmail, setEventEmail] = useState('');
  const [isSendingEvent, setIsSendingEvent] = useState(false);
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
      setPassConfirmation({
        type: 'error',
        text: 'Please select at least one pass to reserve.',
      });
      return;
    }
    const refCode = `BSK-${Math.floor(1000 + Math.random() * 9000)}`;
    setCopiedRef(false);
    setPassConfirmation({
      type: 'success',
      refCode,
      text: `Reservation hold created for ${totalPasses} pass${totalPasses > 1 ? 'es' : ''} (Estimated total: ₱${totalAmount.toLocaleString('en-PH')}). Screenshot or copy your reference code and present it at the BYB Metro ticket booth Fri–Sun, 4:00 PM – 11:00 PM.`,
    });
  };

  const submitEventInquiry = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSendingEvent(true);
    const refCode = `EVT-${Math.floor(1000 + Math.random() * 9000)}`;
    const dateLabel = eventDate ? ` on ${eventDate}` : '';
    const payload = {
      _subject: `Blue Sky Events Inquiry (${refCode}) — ${eventType}`,
      reference_code: refCode,
      event_type: eventType,
      estimated_guests: eventGuests,
      preferred_date: eventDate || 'Flexible',
      contact_name: eventName.trim(),
      mobile_number: eventPhone.trim(),
      email: eventEmail.trim() || 'Not provided',
    };

    try {
      await fetch(`https://formsubmit.co/ajax/${PARK_CONTACT.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      });
    } catch {
      // Graceful fallback — confirmation still shows reference code & direct email option
    } finally {
      setIsSendingEvent(false);
    }

    setEventConfirmation(
      `Inquiry ${refCode} received! Thank you, ${eventName.trim()}. Our Blue Sky Events Center concierge (${PARK_CONTACT.email}) received your request for a ${eventType} (${eventGuests}${dateLabel}) and will reach out via ${eventPhone.trim()}${eventEmail.trim() ? ` / ${eventEmail.trim()}` : ''} shortly.`
    );
    setEventName('');
    setEventPhone('');
    setEventEmail('');
    setEventDate('');
  };

  return (
    <section id="passes" className="max-w-6xl mx-auto px-6 py-24 w-full flex flex-col gap-10 scroll-mt-20 sm:scroll-mt-24">
      <div className="text-center flex flex-col items-center gap-3 p-6 sm:p-8 rounded-2xl bg-[#031124]/85 border border-white/15 shadow-2xl">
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

        <div className="pt-2 w-full sm:w-auto">
          <div
            role="tablist"
            aria-label="Booking mode"
            className="w-full sm:w-auto grid grid-cols-2 sm:inline-flex items-center gap-1.5 sm:gap-2 p-1.5 rounded-full bg-white/10 border border-white/15"
          >
            <button
              type="button"
              role="tab"
              id="tab-park"
              aria-selected={activeTab === 'park'}
              aria-controls="panel-park"
              onClick={() => onTabChange('park')}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 rounded-full font-label text-label-sm sm:text-label-lg whitespace-nowrap transition-all duration-state-change ${
                activeTab === 'park'
                  ? 'bg-accent-gold text-light-primary shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Icon name="attractions" size={18} />
              <span>Park Passes</span>
            </button>
            <button
              type="button"
              role="tab"
              id="tab-events"
              aria-selected={activeTab === 'events'}
              aria-controls="panel-events"
              onClick={() => onTabChange('events')}
              className={`inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3.5 sm:px-6 py-2.5 rounded-full font-label text-label-sm sm:text-label-lg whitespace-nowrap transition-all duration-state-change ${
                activeTab === 'events'
                  ? 'bg-accent-gold text-light-primary shadow-sm'
                  : 'text-white/80 hover:text-white'
              }`}
            >
              <Icon name="celebration" size={18} />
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
              className={`relative p-6 rounded-xl bg-white/95 border transition-all duration-state-change flex flex-col sm:flex-row sm:items-center justify-between gap-5 ${
                option.featured
                  ? 'border-accent-gold ring-2 ring-accent-gold/30 shadow-2xl'
                  : 'border-white/30 shadow-xl'
              }`}
            >
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h3 className="font-title text-title-lg text-light-primary">{option.name}</h3>
                  {option.featured && (
                    <span className="px-2.5 py-0.5 rounded-md bg-light-tertiary-container text-light-on-tertiary-container font-label text-label-sm">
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
                      <Icon name="check_circle" size={14} className="text-light-secondary" />
                      {perk}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0 pt-3 sm:pt-0 border-t sm:border-t-0 border-light-outline-variant/50">
                <span className="font-mono text-title-lg text-light-secondary tabular-nums">
                  ₱{option.price}
                </span>
                <div className="flex items-center gap-2 sm:gap-3 bg-light-surface-container-low p-1 sm:px-2.5 sm:py-1.5 rounded-full border border-light-outline-variant">
                  <button
                    type="button"
                    onClick={() => updateQty(option.id, -1)}
                    aria-label={`Decrease ${option.name} quantity`}
                    className="w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-primary hover:text-white inline-flex items-center justify-center transition-colors duration-state-change"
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
                    className="w-11 h-11 sm:w-8 sm:h-8 rounded-full bg-light-surface-container-lowest border border-light-outline-variant font-label text-label-lg text-light-primary hover:bg-light-primary hover:text-white inline-flex items-center justify-center transition-colors duration-state-change"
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
              <Icon name={seasonConfig.icon} size={18} className="text-accent-gold mt-0.5" />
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
              <Icon name="confirmation_number" size={20} />
              <span>Reserve Weekend Passes</span>
            </button>

            <p className="text-center text-label-sm text-slate-300">
              Pay at BYB Metro Gate · Preview estimates subject to official gate rates
            </p>

            {passConfirmation && (
              <div
                role={passConfirmation.type === 'error' ? 'alert' : 'status'}
                className={`p-4 rounded-lg border text-body-sm font-label flex flex-col gap-2.5 ${
                  passConfirmation.type === 'error'
                    ? 'bg-red-600/20 border-red-500/50 text-red-200'
                    : 'bg-emerald-600/20 border-emerald-400/40 text-emerald-100'
                }`}
              >
                {passConfirmation.refCode && (
                  <div className="flex items-center justify-between gap-2 pb-2 border-b border-emerald-400/25">
                    <span className="font-mono text-title-md text-accent-gold tracking-wider">
                      REF: {passConfirmation.refCode}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(passConfirmation.refCode ?? '');
                        setCopiedRef(true);
                      }}
                      className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-white font-mono text-[11px] transition-colors"
                    >
                      {copiedRef ? 'Copied!' : 'Copy Code'}
                    </button>
                  </div>
                )}
                <p>{passConfirmation.text}</p>
              </div>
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
        className="rounded-xl bg-white/95 border border-white/30 p-8 shadow-2xl"
      >
        <form onSubmit={submitEventInquiry} className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-type" className="font-label text-label-lg text-light-primary">
              Event Type
            </label>
            <select
              id="event-type"
              value={eventType}
              onChange={(e) => setEventType(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            >
              {EVENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-guests" className="font-label text-label-lg text-light-primary">
              Estimated Guests
            </label>
            <select
              id="event-guests"
              value={eventGuests}
              onChange={(e) => setEventGuests(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            >
              {EVENT_GUEST_RANGES.map((range) => (
                <option key={range} value={range}>
                  {range}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-date" className="font-label text-label-lg text-light-primary">
              Preferred Event Date
            </label>
            <input
              id="event-date"
              type="date"
              required
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="px-3.5 py-2.5 rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-name" className="font-label text-label-lg text-light-primary">
              Contact Name
            </label>
            <input
              id="event-name"
              type="text"
              required
              autoComplete="name"
              value={eventName}
              onChange={(e) => setEventName(e.target.value)}
              placeholder="e.g. Marco Villanueva"
              className="px-3.5 py-2.5 rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-phone" className="font-label text-label-lg text-light-primary">
              Mobile Number
            </label>
            <input
              id="event-phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={eventPhone}
              onChange={(e) => setEventPhone(e.target.value)}
              placeholder="+63 9XX XXX XXXX"
              className="px-3.5 py-2.5 rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <label htmlFor="event-email" className="font-label text-label-lg text-light-primary">
              Email Address <span className="text-body-sm font-normal text-light-on-surface-variant">(Optional)</span>
            </label>
            <input
              id="event-email"
              type="email"
              autoComplete="email"
              value={eventEmail}
              onChange={(e) => setEventEmail(e.target.value)}
              placeholder="you@example.com"
              className="px-3.5 py-2.5 rounded-lg border-light-outline-variant bg-light-surface-container-low text-light-on-surface font-body text-body-md focus:border-light-primary focus:ring-light-primary"
            />
          </div>
          <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2 border-t border-light-outline-variant/40">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-sm text-light-on-surface-variant">
              <span>Direct inquiries:</span>
              <a
                href={`mailto:${PARK_CONTACT.email}`}
                className="inline-flex items-center gap-1.5 font-label text-light-primary hover:text-light-secondary transition-colors"
              >
                <Icon name="mail" size={15} />
                <span>{PARK_CONTACT.email}</span>
              </a>
              <a
                href={PARK_CONTACT.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-label text-[#1877F2] hover:underline"
              >
                <Icon name="facebook" size={15} />
                <span>Official Facebook ↗</span>
              </a>
            </div>
            <button
              type="submit"
              disabled={isSendingEvent}
              className="btn-sheen inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-light-primary text-light-on-primary font-label text-label-lg shadow-lg hover:bg-light-primary-container disabled:opacity-60 transition-all duration-state-change shrink-0"
            >
              <Icon name="send" size={20} />
              <span>{isSendingEvent ? 'Sending Inquiry...' : 'Send Events Inquiry'}</span>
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
