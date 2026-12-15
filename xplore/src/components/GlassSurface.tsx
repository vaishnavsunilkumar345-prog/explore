import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

type GlassElementTag =
  | 'div'
  | 'aside'
  | 'header'
  | 'nav'
  | 'article'
  | 'section'
  | 'footer'
  | 'button';

export interface GlassSurfaceProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'color'> {
  children?: React.ReactNode;
  as?: GlassElementTag;
  width?: number | string;
  height?: number | string;
  borderRadius?: number;
  borderWidth?: number;
  brightness?: number;
  opacity?: number;
  blur?: number;
  displace?: number;
  backgroundOpacity?: number;
  saturation?: number;
  distortionScale?: number;
  redOffset?: number;
  greenOffset?: number;
  blueOffset?: number;
  xChannel?: 'R' | 'G' | 'B';
  yChannel?: 'R' | 'G' | 'B';
  mixBlendMode?:
    | 'normal'
    | 'multiply'
    | 'screen'
    | 'overlay'
    | 'darken'
    | 'lighten'
    | 'color-dodge'
    | 'color-burn'
    | 'hard-light'
    | 'soft-light'
    | 'difference'
    | 'exclusion'
    | 'hue'
    | 'saturation'
    | 'color'
    | 'luminosity';
  shape?: string;
  backdrop?: React.RefObject<
    HTMLVideoElement | HTMLImageElement | HTMLCanvasElement | null
  >;
  refraction?: boolean;
  renderer?: 'auto' | 'svg' | 'css';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
}

let cachedSvgBackdropSupport: boolean | null = null;

function supportsSvgBackdropFilter(): boolean {
  if (cachedSvgBackdropSupport !== null) return cachedSvgBackdropSupport;
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent;
  const isWebkit = /Safari/.test(ua) && !/Chrome|Chromium|Edg/.test(ua);
  const isFirefox = /Firefox/.test(ua);
  if (isWebkit || isFirefox) {
    cachedSvgBackdropSupport = false;
    return false;
  }
  const div = document.createElement('div');
  div.style.backdropFilter = 'url(#glass-probe)';
  cachedSvgBackdropSupport = div.style.backdropFilter !== '';
  return cachedSvgBackdropSupport;
}

export function GlassSurface({
  children,
  as = 'div',
  width,
  height,
  borderRadius,
  borderWidth = 0.07,
  brightness = 50,
  opacity = 0.93,
  blur = 11,
  displace = 0.5,
  backgroundOpacity = 0.16,
  saturation = 1.25,
  distortionScale = -180,
  redOffset = 0,
  greenOffset = 10,
  blueOffset = 20,
  xChannel = 'R',
  yChannel = 'G',
  mixBlendMode = 'difference',
  shape,
  backdrop,
  refraction = true,
  renderer = 'auto',
  className = '',
  style,
  ...rest
}: GlassSurfaceProps) {
  const rawId = useId();
  const safeId = useMemo(() => rawId.replace(/[^a-zA-Z0-9_-]/g, ''), [rawId]);
  const filterId = `glass-filter-${safeId}`;
  const redGradId = `glass-red-${safeId}`;
  const blueGradId = `glass-blue-${safeId}`;

  const containerRef = useRef<HTMLElement | null>(null);
  const feImageRef = useRef<SVGFEImageElement | null>(null);
  const redChannelRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const greenChannelRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const blueChannelRef = useRef<SVGFEDisplacementMapElement | null>(null);
  const gaussianBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);

  const [svgSupported, setSvgSupported] = useState(false);

  useEffect(() => {
    setSvgSupported(supportsSvgBackdropFilter());
  }, []);

  const useSvgRefraction =
    refraction && renderer !== 'css' && (renderer === 'svg' || svgSupported);

  const buildDisplacementUri = useCallback(
    (rectWidth: number, rectHeight: number, resolvedRadius: number) => {
      const w = Math.max(24, Math.round(rectWidth));
      const h = Math.max(24, Math.round(rectHeight));
      const edgeSize = Math.min(w, h) * (borderWidth * 0.5);
      const r = Math.min(resolvedRadius, Math.min(w, h) * 0.5);

      const svgContent = `
        <svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="${redGradId}" x1="100%" y1="0%" x2="0%" y2="0%">
              <stop offset="0%" stop-color="#0000"/>
              <stop offset="100%" stop-color="red"/>
            </linearGradient>
            <linearGradient id="${blueGradId}" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stop-color="#0000"/>
              <stop offset="100%" stop-color="blue"/>
            </linearGradient>
          </defs>
          <rect x="0" y="0" width="${w}" height="${h}" fill="black" />
          <rect x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="url(#${redGradId})" />
          <rect x="0" y="0" width="${w}" height="${h}" rx="${r}" fill="url(#${blueGradId})" style="mix-blend-mode: ${mixBlendMode}" />
          <rect x="${edgeSize}" y="${edgeSize}" width="${Math.max(1, w - edgeSize * 2)}" height="${Math.max(1, h - edgeSize * 2)}" rx="${r}" fill="hsl(0 0% ${brightness}% / ${opacity})" style="filter:blur(${blur}px)" />
        </svg>
      `;

      return `data:image/svg+xml,${encodeURIComponent(svgContent)}`;
    },
    [
      blueGradId,
      blur,
      borderWidth,
      brightness,
      mixBlendMode,
      opacity,
      redGradId,
    ]
  );

  const syncDisplacement = useCallback(() => {
    const el = containerRef.current;
    if (!el || !useSvgRefraction) return;

    const rect = el.getBoundingClientRect();
    const w = rect.width || 320;
    const h = rect.height || 76;
    let resolvedRadius = borderRadius ?? 16;
    if (borderRadius === undefined) {
      const computedRadius = parseFloat(getComputedStyle(el).borderTopLeftRadius);
      if (Number.isFinite(computedRadius) && computedRadius > 0) {
        resolvedRadius = computedRadius;
      }
    }

    if (feImageRef.current) {
      feImageRef.current.setAttribute(
        'href',
        buildDisplacementUri(w, h, resolvedRadius)
      );
    }

    const channelMap: Array<{
      ref: React.RefObject<SVGFEDisplacementMapElement | null>;
      offset: number;
    }> = [
      { ref: redChannelRef, offset: redOffset },
      { ref: greenChannelRef, offset: greenOffset },
      { ref: blueChannelRef, offset: blueOffset },
    ];

    channelMap.forEach(({ ref, offset }) => {
      if (ref.current) {
        ref.current.setAttribute('scale', String(distortionScale + offset));
        ref.current.setAttribute('xChannelSelector', xChannel);
        ref.current.setAttribute('yChannelSelector', yChannel);
      }
    });

    if (gaussianBlurRef.current) {
      gaussianBlurRef.current.setAttribute('stdDeviation', String(displace));
    }
  }, [
    blueOffset,
    borderRadius,
    buildDisplacementUri,
    displace,
    distortionScale,
    greenOffset,
    redOffset,
    useSvgRefraction,
    xChannel,
    yChannel,
  ]);

  useEffect(() => {
    if (!useSvgRefraction) return;
    syncDisplacement();

    const el = containerRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;

    let rafId = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(syncDisplacement);
    });
    ro.observe(el);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [syncDisplacement, useSvgRefraction]);

  const hasPositionClass = /\b(absolute|fixed|sticky|relative)\b/.test(className);
  const frostBlurPx = Math.max(6, Math.round(blur * 0.9));

  const backdropFilterValue = useSvgRefraction
    ? `blur(${frostBlurPx}px) url(#${filterId}) saturate(${saturation})`
    : `blur(${Math.max(10, blur + 2)}px) saturate(${Math.max(1.35, saturation)})`;

  const resolvedStyle: React.CSSProperties = {
    ...(width !== undefined
      ? { width: typeof width === 'number' ? `${width}px` : width }
      : {}),
    ...(height !== undefined
      ? { height: typeof height === 'number' ? `${height}px` : height }
      : {}),
    ...(borderRadius !== undefined ? { borderRadius: `${borderRadius}px` } : {}),
    backgroundColor: `rgba(12, 18, 32, ${backgroundOpacity})`,
    backgroundImage:
      'linear-gradient(135deg, rgba(255, 255, 255, 0.08) 0%, rgba(173, 198, 255, 0.03) 48%, rgba(10, 14, 24, 0.06) 100%)',
    backdropFilter: backdropFilterValue,
    WebkitBackdropFilter: backdropFilterValue,
    border: '1px solid rgba(255, 255, 255, 0.14)',
    boxShadow:
      'inset 0 1px 0 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 0 rgba(255, 255, 255, 0.07), inset 0 0 22px rgba(173, 198, 255, 0.05), 0 12px 34px -8px rgba(0, 0, 0, 0.58)',
    ...(shape
      ? {
          maskImage: `url(${shape})`,
          WebkitMaskImage: `url(${shape})`,
          maskSize: 'contain',
          WebkitMaskSize: 'contain',
          maskRepeat: 'no-repeat',
          WebkitMaskRepeat: 'no-repeat',
          maskPosition: 'center',
          WebkitMaskPosition: 'center',
        }
      : {}),
    ...style,
  };

  void backdrop;

  const Tag = as as React.ElementType;

  return (
    <Tag
      ref={containerRef}
      className={`${hasPositionClass ? '' : 'relative '}${className}`.trim()}
      style={resolvedStyle}
      {...rest}
    >
      {useSvgRefraction && (
        <svg
          className="pointer-events-none absolute inset-0 w-0 h-0 overflow-hidden"
          aria-hidden="true"
        >
          <defs>
            <filter
              id={filterId}
              colorInterpolationFilters="sRGB"
              x="0%"
              y="0%"
              width="100%"
              height="100%"
            >
              <feImage
                ref={feImageRef}
                x="0"
                y="0"
                width="100%"
                height="100%"
                preserveAspectRatio="none"
                result="map"
              />
              <feDisplacementMap
                ref={redChannelRef}
                in="SourceGraphic"
                in2="map"
                result="dispRed"
              />
              <feColorMatrix
                in="dispRed"
                type="matrix"
                values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="red"
              />
              <feDisplacementMap
                ref={greenChannelRef}
                in="SourceGraphic"
                in2="map"
                result="dispGreen"
              />
              <feColorMatrix
                in="dispGreen"
                type="matrix"
                values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
                result="green"
              />
              <feDisplacementMap
                ref={blueChannelRef}
                in="SourceGraphic"
                in2="map"
                result="dispBlue"
              />
              <feColorMatrix
                in="dispBlue"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
                result="blue"
              />
              <feBlend in="red" in2="green" mode="screen" result="rg" />
              <feBlend in="rg" in2="blue" mode="screen" result="output" />
              <feGaussianBlur
                ref={gaussianBlurRef}
                in="output"
                stdDeviation={displace}
              />
            </filter>
          </defs>
        </svg>
      )}
      {children}
    </Tag>
  );
}

export default GlassSurface;
