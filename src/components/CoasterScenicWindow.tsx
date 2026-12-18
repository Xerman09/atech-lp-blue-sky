interface CoasterScenicWindowProps {
  progress: number;
}

const CHAPTERS = [
  {
    range: [0, 0.25],
    eyebrow: '01 · THE ASCENT',
    title: 'Climb Above the BYB Metro Skyline',
    description:
      'Watch the live 3D Star Trails coaster cruise smoothly above BYB Metro past Sola (50m Ferris Wheel) and every park attraction.',
    metric: '50m Peak Horizon',
  },
  {
    range: [0.25, 0.55],
    eyebrow: '02 · BANKED TWILIGHT DROP',
    title: 'Zero-Gravity Plunge Across the Park',
    description:
      'Carve sweeping golden-lit steel curves right behind our rides showcase and Snow World promenade.',
    metric: '72 km/h Peak Rush',
  },
  {
    range: [0.55, 0.8],
    eyebrow: '03 · GOLDEN HELIX',
    title: 'Sweeping Over the Grand Pavilion',
    description:
      'Glide past the illuminated 800-seat Events Center and BYB Metro dining plaza under the Bayambang night sky.',
    metric: '2.8G Banked Curve',
  },
  {
    range: [0.8, 1.01],
    eyebrow: '04 · GRAND FINALE',
    title: 'Station Return & Weekend Passes',
    description:
      'Complete the full-page loop and lock in your weekend Ride-All-You-Can passes or private venue reservation.',
    metric: 'Fri–Sun · 4PM–11PM',
  },
];

export function CoasterScenicWindow({ progress }: CoasterScenicWindowProps) {
  const chapter =
    CHAPTERS.find((c) => progress >= c.range[0] && progress < c.range[1]) ??
    CHAPTERS[CHAPTERS.length - 1];

  return (
    <section
      id="coaster-experience"
      aria-label="3D Star Trails Scenic View"
      className="relative min-h-[78vh] flex items-end py-16 px-6 pointer-events-none scroll-mt-20 sm:scroll-mt-24"
    >
      <div className="max-w-7xl mx-auto w-full">
        <div className="pointer-events-auto max-w-lg rounded-2xl bg-[#031124]/90 sm:bg-[#031124]/70 sm:backdrop-blur-md border border-white/15 p-6 text-white shadow-2xl">
          <div className="flex items-center justify-between gap-4 mb-2">
            <span className="font-mono text-label-sm tracking-widest text-accent-gold uppercase">
              {chapter.eyebrow}
            </span>
            <span className="px-2.5 py-0.5 rounded-md bg-white/10 text-accent-sky font-mono text-label-sm">
              {chapter.metric}
            </span>
          </div>
          <h2 className="font-headline text-headline-lg-mobile sm:text-headline-md text-white mb-2">
            {chapter.title}
          </h2>
          <p className="text-body-sm sm:text-body-md text-white/80 text-pretty">
            {chapter.description}
          </p>
        </div>
      </div>
    </section>
  );
}
