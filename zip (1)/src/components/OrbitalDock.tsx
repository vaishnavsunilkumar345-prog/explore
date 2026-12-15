import { SOLAR_DATA } from '../data/solarData';
import { GlassSurface } from './GlassSurface';

interface OrbitalDockProps {
  selectedBodyId: string | null;
  onSelectOverview: () => void;
  onSelectBody: (bodyId: string) => void;
}

export function OrbitalDock({
  selectedBodyId,
  onSelectOverview,
  onSelectBody,
}: OrbitalDockProps) {
  const isOverview = selectedBodyId === null;

  return (
    <nav
      aria-label="Solar system bodies"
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
          className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
            isOverview
              ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_16px_rgba(173,198,255,0.35)]'
              : 'bg-white/[0.06] text-dark-on-surface border border-white/[0.12] hover:bg-white/[0.14]'
          }`}
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            public
          </span>
          <span>Solar System</span>
        </button>

        {SOLAR_DATA.map((b) => {
          const active = selectedBodyId === b.id;
          return (
            <button
              key={b.id}
              type="button"
              onClick={() => onSelectBody(b.id)}
              aria-pressed={active}
              className={`inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-full font-label text-label-sm whitespace-nowrap shrink-0 transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt cursor-pointer ${
                active
                  ? 'bg-dark-primary text-dark-on-primary shadow-[0_0_16px_rgba(173,198,255,0.35)]'
                  : 'bg-white/[0.06] text-dark-on-surface border border-white/[0.12] hover:bg-white/[0.14]'
              }`}
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-full inline-block shrink-0"
                style={{ backgroundColor: b.color }}
              />
              <span>{b.name}</span>
            </button>
          );
        })}
      </GlassSurface>
    </nav>
  );
}
