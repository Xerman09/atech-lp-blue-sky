import { useState } from 'react';
import { FAQS, PARK_CONTACT } from '../data/parkData';
import { Icon } from './Icon';

export function LocationFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="location"
      className="bg-[#031124]/85 border-t border-white/10 scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto px-6 py-20 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="flex flex-col gap-5">
          <span className="font-mono text-label-sm uppercase tracking-widest text-accent-gold">
            Destination Guide
          </span>
          <h2 className="font-headline text-headline-lg-mobile sm:text-headline-lg text-white">
            Plan Your Trip to BYB Metro
          </h2>
          <p className="text-body-md text-white/80 text-pretty">
            Located inside the 67-hectare BYB Metro township along Bani Barangay Road, Bayambang,
            Pangasinan—just minutes from the iconic St. Vincent Ferrer Prayer Park.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="p-5 rounded-xl bg-white/95 border border-white/30 shadow-xl flex flex-col gap-2">
              <Icon name="schedule" size={24} className="text-light-secondary" />
              <p className="font-title text-title-md text-light-primary">Theme Park Hours</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Friday – Sunday: 4:00 PM – 11:00 PM (Mon–Thu open for private event bookings)
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white/95 border border-white/30 shadow-xl flex flex-col gap-2">
              <Icon name="local_parking" size={24} className="text-light-primary" />
              <p className="font-title text-title-md text-light-primary">Parking, Dining &amp; Lockers</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Dedicated township parking, BYB Metro food stalls, and QUBE Smart Lockers on-site.
              </p>
            </div>
            <div className="sm:col-span-2 p-5 rounded-xl bg-white/95 border border-white/30 shadow-xl flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="font-title text-title-md text-light-primary">
                  Official Contact &amp; Updates
                </p>
                <span className="px-2.5 py-0.5 rounded-md bg-light-tertiary-container text-light-on-tertiary-container font-mono text-label-sm">
                  #{PARK_CONTACT.tagline.replace(/[^A-Za-z]/g, '')}
                </span>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-2.5">
                <a
                  href={`mailto:${PARK_CONTACT.email}`}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-light-surface-container-high text-light-primary hover:bg-light-primary hover:text-white font-label text-label-sm transition-colors"
                >
                  <Icon name="mail" size={16} />
                  <span className="break-all">{PARK_CONTACT.email}</span>
                </a>
                <a
                  href={PARK_CONTACT.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#1877F2] text-white hover:brightness-110 font-label text-label-sm transition-all"
                >
                  <Icon name="facebook" size={16} />
                  <span>Message on Facebook ↗</span>
                </a>
              </div>
            </div>
            <div className="sm:col-span-2 p-5 rounded-xl bg-white/95 border border-accent-gold/40 shadow-xl flex items-start gap-3.5">
              <Icon name="account_balance" size={24} className="text-accent-gold mt-0.5" />
              <div>
                <p className="font-title text-title-md text-light-primary">
                  Adjacent Landmark: St. Vincent Ferrer Prayer Park
                </p>
                <p className="text-body-sm text-light-on-surface-variant">
                  Right beside BYB Metro along Bani Brgy. Road—home to the 50.23-meter Guinness
                  World Record tallest bamboo statue in Bayambang, Pangasinan.
                </p>
              </div>
            </div>
          </div>

          {/* Real Interactive Google Map of Blue Sky Theme Park, BYB Metro, Bayambang */}
          <div className="mt-2 rounded-2xl overflow-hidden border border-white/20 bg-[#031124]/80 shadow-2xl">
            <div className="px-4 py-3 flex items-center justify-between gap-3 border-b border-white/10">
              <div className="flex items-center gap-2 text-white">
                <Icon name="location_on" size={18} className="text-accent-gold" />
                <span className="font-label text-label-sm">
                  Blue Sky Theme Park · BYB Metro, Brgy. Bani, Bayambang
                </span>
              </div>
              <a
                href="https://www.google.com/maps/search/?api=1&query=Blue+Sky+Theme+Park+BYB+Metro+Bayambang+Pangasinan"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-label-sm text-accent-gold hover:underline shrink-0"
              >
                Open Maps ↗
              </a>
            </div>
            <iframe
              title="Blue Sky Theme Park & Events Center, BYB Metro, Bayambang Map"
              src="https://maps.google.com/maps?q=Blue%20Sky%20Theme%20Park%20BYB%20Metro%20Bayambang%20Pangasinan&t=&z=15&ie=UTF8&iwloc=&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="w-full h-64 border-0"
            />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <span className="font-mono text-label-sm uppercase tracking-widest text-accent-gold">
            Visitor Answers
          </span>
          <h3 className="font-headline text-headline-md text-white">
            Frequently Asked Questions
          </h3>
          <div className="flex flex-col gap-3 pt-1">
            {FAQS.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.question}
                  className="rounded-xl bg-white/95 border border-white/30 shadow-xl overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-title text-title-md text-light-primary hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <Icon
                      name="expand_more"
                      size={20}
                      className={`text-light-primary transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-body-sm text-light-on-surface-variant border-t border-light-outline-variant/40 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
