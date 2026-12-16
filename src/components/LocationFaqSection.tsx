import { useState } from 'react';
import { FAQS } from '../data/parkData';

export function LocationFaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      id="location"
      className="bg-[#031124]/65 backdrop-blur-md border-t border-white/10"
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
            <div className="p-5 rounded-xl bg-white/95 backdrop-blur-xl border border-white/30 shadow-xl flex flex-col gap-2">
              <span className="material-symbols-outlined text-light-secondary text-headline-md" aria-hidden="true">
                schedule
              </span>
              <p className="font-title text-title-md text-light-primary">Theme Park Hours</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Friday – Sunday: 4:00 PM – 11:00 PM (Mon–Thu open for private event bookings)
              </p>
            </div>
            <div className="p-5 rounded-xl bg-white/95 backdrop-blur-xl border border-white/30 shadow-xl flex flex-col gap-2">
              <span className="material-symbols-outlined text-light-primary text-headline-md" aria-hidden="true">
                local_parking
              </span>
              <p className="font-title text-title-md text-light-primary">Parking &amp; Dining</p>
              <p className="text-body-sm text-light-on-surface-variant">
                Dedicated township parking and BYB Metro food stalls &amp; restaurants on site.
              </p>
            </div>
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
                  className="rounded-xl bg-white/95 backdrop-blur-xl border border-white/30 shadow-xl overflow-hidden transition-colors"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-title text-title-md text-light-primary hover:bg-light-surface-container-low/60 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <span
                      className={`material-symbols-outlined text-light-primary transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    >
                      expand_more
                    </span>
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
