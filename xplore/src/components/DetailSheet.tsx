import { useState } from 'react';
import { CelestialBody, MoonData } from '../data/solarData';
import { GlassSurface } from './GlassSurface';

export type DetailTab = 'overview' | 'history' | 'moons';

interface DetailSheetProps {
  body: CelestialBody;
  activeMoon: MoonData | null;
  isPaused: boolean;
  onClose: () => void;
  onSelectBodyOnly: (bodyId: string) => void;
  onSelectMoon: (bodyId: string, moonId: string) => void;
}

export function DetailSheet({
  body,
  activeMoon,
  isPaused,
  onClose,
  onSelectBodyOnly,
  onSelectMoon,
}: DetailSheetProps) {
  const [activeTab, setActiveTab] = useState<DetailTab>('overview');

  const metricList = activeMoon
    ? [
        { label: 'Diameter', value: activeMoon.diameter },
        { label: 'Orbital Period', value: activeMoon.period },
        { label: 'Surface Gravity', value: activeMoon.gravity },
        { label: 'Parent Body', value: body.name },
      ]
    : body.metrics;

  const tabs: { id: DetailTab; label: string }[] = [
    { id: 'overview', label: 'Overview' },
    { id: 'history', label: 'Past History' },
    { id: 'moons', label: `Moons (${body.moons.length})` },
  ];

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setActiveTab(tabs[(idx + 1) % tabs.length].id);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setActiveTab(tabs[(idx - 1 + tabs.length) % tabs.length].id);
    }
  };

  const noMoonsExplanation =
    body.category === 'comet'
      ? `${body.name} is an icy cometary nucleus with insufficient gravity to retain permanent natural satellites.`
      : body.id === 'ceres'
        ? 'Ceres has no known natural moons, despite accounting for roughly one-third of the main Asteroid Belt’s mass.'
        : `${body.name} orbits the Sun without any natural satellites. Its proximity to solar tidal forces prevents stable long-term moon capture.`;

  return (
    <GlassSurface
      as="aside"
      aria-label="Celestial body inspector"
      borderRadius={18}
      distortionScale={-180}
      displace={0.5}
      backgroundOpacity={0.22}
      blur={11}
      saturation={1.25}
      redOffset={0}
      greenOffset={10}
      blueOffset={20}
      className="absolute top-28 md:top-24 left-gutter-md md:left-page-margin bottom-24 w-[calc(100vw-2rem)] sm:w-96 z-30 flex flex-col overflow-hidden transition-transform duration-surface-enter ease-surface-enter"
    >
      {/* Sheet Header */}
      <div className="p-gutter-md border-b border-white/[0.12] flex items-start justify-between gap-gutter-sm bg-white/[0.04]">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <div className="flex items-center gap-gutter-sm flex-wrap">
            <span className="inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-cobalt/25 border border-cobalt/40 text-accent font-label text-label-sm">
              {activeMoon ? `Moon of ${body.name}` : body.type}
            </span>
            <span className="inline-flex items-center gap-gutter-xs font-mono text-mono-sm text-dark-tertiary">
              {isPaused ? 'PAUSED' : 'LIVE TRACKING'}
            </span>
          </div>
          <div className="flex items-baseline gap-gutter-sm flex-wrap">
            <h2 className="font-display text-headline-lg text-dark-on-surface">
              {activeMoon ? activeMoon.name : body.name}
            </h2>
            {activeMoon && (
              <button
                type="button"
                onClick={() => onSelectBodyOnly(body.id)}
                className="font-label text-label-sm text-dark-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt rounded cursor-pointer"
              >
                Back to {body.name}
              </button>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close detail panel"
          className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white/[0.07] text-dark-on-surface border border-white/[0.14] hover:bg-white/[0.15] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors duration-state-change ease-state-change shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            close
          </span>
        </button>
      </div>

      {/* Tabs Navigation */}
      <div className="flex-1 flex flex-col min-h-0">
        <div
          role="tablist"
          aria-label="Celestial body sections"
          className="grid grid-cols-3 border-b border-white/[0.12] bg-white/[0.03]"
        >
          {tabs.map((tab, idx) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                role="tab"
                id={`tab-${tab.id}`}
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => setActiveTab(tab.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`py-gutter-sm px-gutter-sm border-b-2 font-label text-label-lg text-center whitespace-nowrap transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-cobalt cursor-pointer ${
                  active
                    ? 'border-cobalt text-dark-primary'
                    : 'border-transparent text-dark-on-surface-variant hover:text-dark-on-surface'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Tab Panels */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-gutter-md">
          {activeTab === 'overview' && (
            <div
              role="tabpanel"
              id="panel-overview"
              aria-labelledby="tab-overview"
              tabIndex={0}
              className="flex flex-col gap-gutter-md"
            >
              <p className="font-body text-body-md text-dark-on-surface-variant text-pretty">
                {activeMoon ? activeMoon.desc : body.summary}
              </p>

              {/* 2x3 Telemetry Grid */}
              <div className="grid grid-cols-2 gap-gutter-sm items-stretch">
                {metricList.map((m) => (
                  <article
                    key={m.label}
                    className="p-gutter-sm rounded-lg glass-subpanel flex flex-col gap-gutter-xs"
                  >
                    <span className="font-label text-label-sm text-dark-on-surface-variant">
                      {m.label}
                    </span>
                    <span className="font-mono text-mono-md text-dark-on-surface tabular-nums">
                      {m.value}
                    </span>
                  </article>
                ))}
              </div>

              {/* Physical & Atmospheric Breakdown */}
              <div className="p-gutter-md rounded-lg glass-subpanel flex flex-col gap-gutter-sm">
                <h3 className="font-label text-label-sm uppercase text-dark-on-surface-variant">
                  Composition &amp; Dynamics
                </h3>
                <dl className="flex flex-col gap-gutter-xs">
                  {body.facts.map((f) => (
                    <div
                      key={f.k}
                      className="flex items-center justify-between gap-gutter-sm py-gutter-xs border-b border-white/[0.08] last:border-b-0"
                    >
                      <dt className="font-body text-body-sm text-dark-on-surface-variant">
                        {f.k}
                      </dt>
                      <dd className="font-mono text-mono-sm text-dark-on-surface tabular-nums text-right">
                        {f.v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div
              role="tabpanel"
              id="panel-history"
              aria-labelledby="tab-history"
              tabIndex={0}
              className="flex flex-col gap-gutter-sm"
            >
              <p className="font-body text-body-sm text-dark-on-surface-variant mb-gutter-xs">
                Key astronomical discoveries, spacecraft flybys, and surface missions.
              </p>
              <div className="flex flex-col gap-gutter-sm">
                {body.history.map((h) => (
                  <article
                    key={`${h.year}-${h.title}`}
                    className="p-gutter-md rounded-lg glass-subpanel flex flex-col gap-gutter-xs"
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <h4 className="font-title text-title-md text-dark-on-surface">
                        {h.title}
                      </h4>
                      <span className="font-mono text-mono-sm text-dark-tertiary tabular-nums shrink-0">
                        {h.year}
                      </span>
                    </div>
                    <p className="font-body text-body-sm text-dark-on-surface-variant text-pretty">
                      {h.desc}
                    </p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'moons' && (
            <div
              role="tabpanel"
              id="panel-moons"
              aria-labelledby="tab-moons"
              tabIndex={0}
              className="flex flex-col gap-gutter-sm"
            >
              {body.moons.length === 0 ? (
                <div className="p-gutter-md rounded-lg glass-subpanel flex flex-col gap-gutter-xs">
                  <h4 className="font-title text-title-md text-dark-on-surface">
                    No Natural Moons
                  </h4>
                  <p className="font-body text-body-sm text-dark-on-surface-variant">
                    {noMoonsExplanation}
                  </p>
                </div>
              ) : (
                body.moons.map((m) => {
                  const isActiveMoon = activeMoon?.id === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => onSelectMoon(body.id, m.id)}
                      className={`w-full text-left p-gutter-md rounded-lg border cursor-pointer transition-colors duration-state-change flex flex-col gap-gutter-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt ${
                        isActiveMoon
                          ? 'bg-cobalt/20 border-cobalt/60'
                          : 'glass-subpanel hover:border-cobalt/60 hover:bg-white/[0.11]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-sm w-full">
                        <span className="font-title text-title-md text-dark-on-surface">
                          {m.name}
                        </span>
                        <span className="font-mono text-mono-sm text-dark-primary tabular-nums shrink-0">
                          {m.diameter} · {m.period}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-dark-on-surface-variant">
                        {m.desc}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>

      {/* 360 Inspection Footer */}
      <div className="px-gutter-md py-gutter-sm border-t border-white/[0.12] bg-white/[0.04] flex items-center justify-between gap-gutter-sm">
        <span className="font-body text-body-sm text-dark-on-surface-variant">
          Drag 360° to inspect · Scroll to zoom
        </span>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-lg bg-white/[0.07] text-dark-primary border border-white/[0.14] font-label text-label-sm whitespace-nowrap shrink-0 hover:bg-white/[0.14] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cobalt transition-colors duration-state-change cursor-pointer"
        >
          <span className="material-symbols-outlined text-body-md" aria-hidden="true">
            center_focus_strong
          </span>
          <span>Reset View</span>
        </button>
      </div>
    </GlassSurface>
  );
}
