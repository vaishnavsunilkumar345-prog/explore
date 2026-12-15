import { InstrumentId, INSTRUMENTS_DATA } from '../data/instrumentsData';
import { GlassSurface } from './GlassSurface';

interface InstrumentsDockProps {
  selectedInstrumentId: InstrumentId | null;
  onSelectOverview: () => void;
  onSelectInstrument: (id: InstrumentId) => void;
}

export function InstrumentsDock({
  selectedInstrumentId,
  onSelectOverview,
  onSelectInstrument,
}: InstrumentsDockProps) {
  const isOverview = selectedInstrumentId === null;

  return (
    <nav
      aria-label="Musical Instruments navigation"
      className="absolute bottom-gutter-md md:bottom-page-margin left-1/2 -translate-x-1/2 z-20 max-w-full px-gutter-md"
    >
      <GlassSurface
        borderRadius={38}
        distortionScale={-180}
        displace={0.5}
        backgroundOpacity={0.12}
        blur={11}
        saturation={1.28}
        redOffset={0}
        greenOffset={10}
        blueOffset={20}
        className="custom-scrollbar flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs overflow-x-auto"
      >
        <button
          type="button"
          onClick={onSelectOverview}
          aria-pressed={isOverview}
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
            isOverview
              ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_16px_rgba(173,198,255,0.35)]'
              : 'bg-white/[0.06] text-dark-on-surface border border-white/[0.12] hover:bg-white/[0.14]'
          }`}
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            library_music
          </span>
          <span>All Stage</span>
        </button>

        {INSTRUMENTS_DATA.map((inst) => {
          const active = selectedInstrumentId === inst.id;
          return (
            <button
              key={inst.id}
              type="button"
              onClick={() => onSelectInstrument(inst.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
                active
                  ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_16px_rgba(173,198,255,0.35)]'
                  : 'bg-white/[0.06] text-dark-on-surface border border-white/[0.12] hover:bg-white/[0.14]'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                style={{ backgroundColor: inst.accentColor }}
              />
              <span>
                {inst.order}. {inst.name}
              </span>
            </button>
          );
        })}
      </GlassSurface>
    </nav>
  );
}
