import React, { useEffect, useRef } from 'react';

export interface AuroraProps {
  colorStops?: string[];
  amplitude?: number;
  blend?: number;
  height?: number;
  speed?: number;
  glow?: number;
  scale?: number;
  brightness?: number;
  layers?: number;
  direction?: 'top' | 'bottom';
  opacity?: number;
  mouseInteraction?: boolean;
  intro?: boolean;
  lightMode?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

const VERT_SHADER = /* glsl */ `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const FRAG_SHADER = /* glsl */ `
precision highp float;

uniform float uTime;
uniform float uAmplitude;
uniform float uBlend;
uniform float uHeight;
uniform float uGlow;
uniform float uScale;
uniform float uBrightness;
uniform float uDirection;
uniform float uOpacity;
uniform float uIntro;
uniform float uLightMode;
uniform int uLayers;
uniform int uStopCount;
uniform vec3 uColorStops[8];
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uMouseActive;

vec3 permute(vec3 x) {
  return mod(((x * 34.0) + 1.0) * x, 289.0);
}

float snoise(vec2 v) {
  const vec4 C = vec4(
    0.211324865405187,
    0.366025403784439,
    -0.577350269189626,
    0.024390243902439
  );
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);

  vec3 p = permute(
    permute(i.y + vec3(0.0, i1.y, 1.0)) +
    i.x + vec3(0.0, i1.x, 1.0)
  );

  vec3 m = max(
    0.5 - vec3(
      dot(x0, x0),
      dot(x12.xy, x12.xy),
      dot(x12.zw, x12.zw)
    ),
    0.0
  );
  m = m * m;
  m = m * m;

  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);

  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

vec3 sampleRamp(float t) {
  float x = clamp(t, 0.0, 1.0);
  if (uStopCount <= 1) return uColorStops[0];
  float scaled = x * float(uStopCount - 1);
  vec3 col = uColorStops[0];
  for (int i = 0; i < 7; i++) {
    if (i >= uStopCount - 1) break;
    float f = clamp(scaled - float(i), 0.0, 1.0);
    if (scaled >= float(i) && scaled <= float(i + 1)) {
      col = mix(uColorStops[i], uColorStops[i + 1], f);
    }
  }
  return col;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution, vec2(1.0));
  float yAxis = uDirection > 0.5 ? (1.0 - uv.y) : uv.y;

  // Interactive cursor subtle wave shift & local shimmer
  float mouseShift = uMouseActive * (uMouse.x - 0.5) * 0.25;
  float mouseDist = length(vec2(uv.x - uMouse.x, (1.0 - uv.y) - uMouse.y));
  float mouseBoost = uMouseActive * exp(-mouseDist * 4.5) * 0.25;

  vec3 totalColor = vec3(0.0);
  float totalAlpha = 0.0;

  for (int layerIdx = 0; layerIdx < 4; layerIdx++) {
    if (layerIdx >= uLayers) break;
    float lf = float(layerIdx);
    float layerPhase = lf * 2.17;
    float layerScale = uScale * (1.0 + lf * 0.32);

    float rampPos = fract(uv.x + mouseShift * 0.35 + lf * 0.14);
    vec3 rampColor = sampleRamp(rampPos);

    float wave = snoise(vec2(
      uv.x * 2.0 * layerScale + uTime * 0.085 + layerPhase + mouseShift,
      uTime * 0.22 + lf * 0.7
    )) * 0.5 * uAmplitude;

    float fineRibbon = snoise(vec2(
      uv.x * 4.6 * layerScale - uTime * 0.12 + layerPhase,
      uTime * 0.16
    )) * 0.18 * uAmplitude;

    float hFactor = exp(wave + fineRibbon);
    float normY = yAxis / max(uHeight, 0.08);
    float heightField = (normY * 2.0 - hFactor + 0.22);

    // Core curtain edge + soft atmospheric glow tail
    float core = clamp((0.28 - heightField * 0.72) / max(uBlend, 0.08), 0.0, 1.4);
    float mid = smoothstep(0.20 - uBlend * 0.55, 0.20 + uBlend * 0.55, 1.0 - heightField);
    float glowBand = exp(-max(0.0, heightField) * (2.6 - uGlow * 1.4)) * uGlow * 0.78;

    float layerIntensity = (mid * 0.65 + core * 0.38 + glowBand + mouseBoost * mid) / (1.0 + lf * 0.45);
    layerIntensity = max(0.0, layerIntensity) * smoothstep(1.35, 0.15, normY);

    vec3 col = layerIntensity * rampColor * uBrightness;
    totalColor += col;
    totalAlpha = max(totalAlpha, clamp(layerIntensity * 0.85, 0.0, 1.0));
  }

  if (uLightMode > 0.5) {
    totalColor = mix(totalColor, vec3(1.0) - (vec3(1.0) - totalColor) * 0.65, 0.35);
  }

  float finalAlpha = clamp(totalAlpha * uOpacity * uIntro, 0.0, 1.0);
  gl_FragColor = vec4(totalColor * uOpacity * uIntro, finalAlpha);
}
`;

function hexToRgbTuple(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean.padEnd(6, '0');
  const num = parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(num)) return [0.32, 0.15, 1.0];
  return [((num >> 16) & 255) / 255, ((num >> 8) & 255) / 255, (num & 255) / 255];
}

export function Aurora({
  colorStops = ['#5227FF', '#7cff67', '#5227FF'],
  amplitude = 1,
  blend = 0.5,
  height = 0.45,
  speed = 1,
  glow = 0.6,
  scale = 1,
  brightness = 1,
  layers = 1,
  direction = 'top',
  opacity = 1,
  mouseInteraction = false,
  intro = false,
  lightMode = false,
  className = '',
  style,
}: AuroraProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const propsRef = useRef({
    colorStops,
    amplitude,
    blend,
    height,
    speed,
    glow,
    scale,
    brightness,
    layers,
    direction,
    opacity,
    mouseInteraction,
    intro,
    lightMode,
  });
  propsRef.current = {
    colorStops,
    amplitude,
    blend,
    height,
    speed,
    glow,
    scale,
    brightness,
    layers,
    direction,
    opacity,
    mouseInteraction,
    intro,
    lightMode,
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const canvas = document.createElement('canvas');
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    container.appendChild(canvas);

    const gl =
      canvas.getContext('webgl2', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
      }) ||
      canvas.getContext('webgl', {
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
      });

    if (!gl) {
      return () => {
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SHADER);
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs);
      if (fs) gl.deleteShader(fs);
      return () => {
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }

    const program = gl.createProgram()!;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return () => {
        if (canvas.parentNode === container) container.removeChild(canvas);
      };
    }

    // Fullscreen triangle covering clip space [-1, 3]
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const loc = {
      uTime: gl.getUniformLocation(program, 'uTime'),
      uAmplitude: gl.getUniformLocation(program, 'uAmplitude'),
      uBlend: gl.getUniformLocation(program, 'uBlend'),
      uHeight: gl.getUniformLocation(program, 'uHeight'),
      uGlow: gl.getUniformLocation(program, 'uGlow'),
      uScale: gl.getUniformLocation(program, 'uScale'),
      uBrightness: gl.getUniformLocation(program, 'uBrightness'),
      uDirection: gl.getUniformLocation(program, 'uDirection'),
      uOpacity: gl.getUniformLocation(program, 'uOpacity'),
      uIntro: gl.getUniformLocation(program, 'uIntro'),
      uLightMode: gl.getUniformLocation(program, 'uLightMode'),
      uLayers: gl.getUniformLocation(program, 'uLayers'),
      uStopCount: gl.getUniformLocation(program, 'uStopCount'),
      uColorStops: gl.getUniformLocation(program, 'uColorStops'),
      uResolution: gl.getUniformLocation(program, 'uResolution'),
      uMouse: gl.getUniformLocation(program, 'uMouse'),
      uMouseActive: gl.getUniformLocation(program, 'uMouseActive'),
    };

    const resize = () => {
      const rect = container.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(1, Math.round(rect.width * dpr));
      const h = Math.max(1, Math.round(rect.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const targetMouse = { x: 0.5, y: 0.3 };
    const currentMouse = { x: 0.5, y: 0.3 };
    let mousePresence = 0;

    const onPointerMove = (e: PointerEvent) => {
      if (!propsRef.current.mouseInteraction) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetMouse.x = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
      targetMouse.y = Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height));
      mousePresence = 1;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let frameId = 0;
    let simTime = 0;
    let lastNow = performance.now();
    const mountTime = lastNow;
    const stopBuffer = new Float32Array(24);

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastNow) / 1000);
      lastNow = now;
      const p = propsRef.current;

      simTime += dt * p.speed;
      currentMouse.x += (targetMouse.x - currentMouse.x) * Math.min(1, dt * 5.5);
      currentMouse.y += (targetMouse.y - currentMouse.y) * Math.min(1, dt * 5.5);

      const introProgress = p.intro
        ? Math.min(1, (now - mountTime) / 1200)
        : 1;
      const easedIntro = 1 - Math.pow(1 - introProgress, 3);

      const stops = p.colorStops.slice(0, 8);
      const stopCount = Math.max(1, stops.length);
      stopBuffer.fill(0);
      for (let i = 0; i < stopCount; i++) {
        const [r, g, b] = hexToRgbTuple(stops[i]);
        stopBuffer[i * 3] = r;
        stopBuffer[i * 3 + 1] = g;
        stopBuffer[i * 3 + 2] = b;
      }

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.uniform1f(loc.uTime, simTime);
      gl.uniform1f(loc.uAmplitude, p.amplitude);
      gl.uniform1f(loc.uBlend, p.blend);
      gl.uniform1f(loc.uHeight, p.height);
      gl.uniform1f(loc.uGlow, p.glow);
      gl.uniform1f(loc.uScale, p.scale);
      gl.uniform1f(loc.uBrightness, p.brightness);
      gl.uniform1f(loc.uDirection, p.direction === 'bottom' ? 0.0 : 1.0);
      gl.uniform1f(loc.uOpacity, p.opacity);
      gl.uniform1f(loc.uIntro, easedIntro);
      gl.uniform1f(loc.uLightMode, p.lightMode ? 1.0 : 0.0);
      gl.uniform1i(loc.uLayers, Math.min(4, Math.max(1, Math.round(p.layers))));
      gl.uniform1i(loc.uStopCount, stopCount);
      gl.uniform3fv(loc.uColorStops, stopBuffer);
      gl.uniform2f(loc.uResolution, canvas.width, canvas.height);
      gl.uniform2f(loc.uMouse, currentMouse.x, currentMouse.y);
      gl.uniform1f(loc.uMouseActive, p.mouseInteraction ? mousePresence : 0.0);

      gl.drawArrays(gl.TRIANGLES, 0, 3);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frameId);
      ro.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative',
        ...style,
      }}
    />
  );
}

export default Aurora;
