import React, { useEffect, useId, useRef, useState } from 'react';

const UNIT_TEXT = 'PEOPLE  \u2726  IMPACT  \u2726  IDEAS  \u2726  ';

function buildCurvyBannerGeometry(width, height, phase, amplitude) {
  const safeW = Math.max(width, 320);
  const safeH = Math.max(height, 110);
  const centerY = safeH * 0.48;
  const halfThick = 26;
  const step = 10;
  const waveFreq = (Math.PI * 2.15) / safeW;

  const topPts = [];
  const botPts = [];
  const centerPts = [];

  for (let x = -40; x <= safeW + 40; x += step) {
    const y = centerY + Math.sin(x * waveFreq - phase) * amplitude;
    centerPts.push([x, y]);
    topPts.push([x, y - halfThick]);
    botPts.push([x, y + halfThick]);
  }

  const toPath = (pts) =>
    pts.map(([x, y], i) => `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`).join(' ');

  const topEdgePath = toPath(topPts);
  const bottomEdgePath = toPath(botPts);
  const ribbonPath = `${topEdgePath} ${[...botPts]
    .reverse()
    .map(([x, y]) => `L${x.toFixed(1)},${y.toFixed(1)}`)
    .join(' ')} Z`;

  return {
    ribbonPath,
    topEdgePath,
    bottomEdgePath,
    centerPath: toPath(centerPts),
  };
}

const WavySummitBand = () => {
  const containerRef = useRef(null);
  const measureRef = useRef(null);

  const pathRef = useRef(null);
  const ribbonRef = useRef(null);
  const topEdgeRef = useRef(null);
  const bottomEdgeRef = useRef(null);
  const textPathRef = useRef(null);

  const uniqueId = useId().replace(/:/g, '');
  const textPathId = `curvy-banner-path-${uniqueId}`;
  const gradId = `curvy-banner-grad-${uniqueId}`;
  const shadowId = `curvy-banner-shadow-${uniqueId}`;

  const [width, setWidth] = useState(390);
  const [unitLength, setUnitLength] = useState(290);

  const height = 114;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const w = Math.round(el.getBoundingClientRect().width);
      if (w > 0) setWidth(w);
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (measureRef.current) {
      const measured = measureRef.current.getComputedTextLength();
      if (measured > 40) setUnitLength(measured);
    }
  }, [width]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let last = performance.now();
    let phase = 0.35;
    let offset = 0;

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      if (!prefersReduced) {
        phase += dt * 1.45;
        offset -= dt * 48;
        if (offset <= -unitLength) {
          offset += unitLength;
        }
      }

      const geo = buildCurvyBannerGeometry(width, height, phase, 13.5);

      if (ribbonRef.current) ribbonRef.current.setAttribute('d', geo.ribbonPath);
      if (topEdgeRef.current) topEdgeRef.current.setAttribute('d', geo.topEdgePath);
      if (bottomEdgeRef.current) bottomEdgeRef.current.setAttribute('d', geo.bottomEdgePath);
      if (pathRef.current) pathRef.current.setAttribute('d', geo.centerPath);
      if (textPathRef.current) {
        textPathRef.current.setAttribute('startOffset', `${offset.toFixed(2)}px`);
      }

      if (!prefersReduced) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [width, unitLength]);

  const initialGeo = buildCurvyBannerGeometry(width, height, 0.35, 13.5);
  const repeatCount = Math.max(8, Math.ceil((width + 600) / Math.max(unitLength, 200)) + 2);
  const repeatedLabel = Array.from({ length: repeatCount }, () => UNIT_TEXT).join('');

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[114px] overflow-visible select-none"
    >
      <svg
        width="100%"
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block w-full h-full overflow-visible"
        role="img"
        aria-label="Curvy moving banner: People, Impact, Ideas"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#A9B0BC" />
            <stop offset="28%" stopColor="#C2C7D0" />
            <stop offset="56%" stopColor="#A3AAB6" />
            <stop offset="82%" stopColor="#C6CBD4" />
            <stop offset="100%" stopColor="#AEB5C0" />
          </linearGradient>

          <filter id={shadowId} x="-10%" y="-40%" width="120%" height="200%">
            <feDropShadow dx="0" dy="8" stdDeviation="7" floodColor="#081B3E" floodOpacity="0.22" />
          </filter>

          <path id={textPathId} ref={pathRef} d={initialGeo.centerPath} />
        </defs>

        <text
          ref={measureRef}
          x="-9999"
          y="-9999"
          className="font-display font-extrabold uppercase"
          style={{ fontSize: '25px', letterSpacing: '0.07em' }}
          aria-hidden="true"
        >
          {UNIT_TEXT}
        </text>

        <path
          ref={ribbonRef}
          d={initialGeo.ribbonPath}
          fill={`url(#${gradId})`}
          filter={`url(#${shadowId})`}
        />

        <path
          ref={topEdgeRef}
          d={initialGeo.topEdgePath}
          fill="none"
          stroke="rgba(255,255,255,0.48)"
          strokeWidth="1.2"
        />
        <path
          ref={bottomEdgeRef}
          d={initialGeo.bottomEdgePath}
          fill="none"
          stroke="rgba(8,27,62,0.18)"
          strokeWidth="1.2"
        />

        <text
          fill="#081B3E"
          dominantBaseline="central"
          className="font-display font-extrabold uppercase"
          style={{ fontSize: '25px', letterSpacing: '0.07em' }}
        >
          <textPath ref={textPathRef} href={`#${textPathId}`} startOffset="0px">
            {repeatedLabel}
          </textPath>
        </text>
      </svg>
    </div>
  );
};

export default WavySummitBand;
