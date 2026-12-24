import { useId, useLayoutEffect, useRef } from 'react';
import '@fontsource/fredoka/latin-600.css';
import pad from './calendar-peach.webp';

// The sheet starts at the perforation in the 1254 × 1254 pad artwork.
const width = 1144;
const january = Array.from({ length: 31 }, (_, i) => i + 1);
const weekdays = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function Print({ day }: { day: number }) {
  return (
    <g fontFamily="Fredoka, sans-serif" fontWeight="600" textAnchor="middle" fill="#754637">
      <text x="535" y="273" fontSize="282" fill="#ef785d">0{day}</text>
      <path d="M727 82v194" stroke="#e9bb9c" strokeWidth="5" strokeLinecap="round" />
      <text x="918" y="164" fontSize="98" fontFamily="Patrick Hand" fontWeight="400">Tháng 1</text>
      <text x="918" y="265" fontSize="100" fill="#d66d52">2026</text>
      <rect x="45" y="366" width="1054" height="78" rx="39" fill="#ffdfce" />
      {weekdays.map((label, i) => (
        <text key={label} x={122 + i * 150} y="421" fontSize="48" fill={i >= 5 ? '#c34a46' : '#8c5542'}>
          {label}
        </text>
      ))}
      {january.map(date => {
        // Jan 1, 2026 is Thursday, column 3 in a Monday-first calendar.
        const cell = date + 2;
        const col = cell % 7;
        return (
          <g key={date} transform={`translate(${122 + col * 150} ${506 + Math.floor(cell / 7) * 88})`}>
            {date === day && (
              <g fill="none" strokeLinecap="round">
                <path d="M27-35C-13-59-74-11-42 25C-17 55 52 29 48-9Q43-51-22-25" stroke="#fb836e" strokeWidth="8" />
                <path d="m50-30 9-13m1 25 13-4" stroke="#f7ae3d" strokeWidth="7" />
              </g>
            )}
            <text y="20" fontSize="59" fill={col >= 5 ? '#d15950' : undefined}>{date}</text>
          </g>
        );
      })}
    </g>
  );
}

// Both sides of a rip share the same irregular contour. Keep it fixed between frames.
function tornEdge(offset: number) {
  return 'M0 6' + Array.from({ length: width / 4 }, (_, i) => {
    const fibre = Math.sin((i + offset) * 12.9898) * 43758.5453;
    const y = 5 + offset + 3 * Math.sin(i * .29 + offset) + 7 * (fibre - Math.floor(fibre));
    return `L${4 * (i + 1)} ${Math.round(y)}`;
  }).join('');
}
const edges = [tornEdge(0), tornEdge(5)];

function Stub({ edge }: { edge: string }) {
  return (
    <>
      <path d={edge} fill="none" stroke="#aa755a" strokeWidth="6" opacity=".42" />
      <path d={edge + 'V2H0Z'} fill="#fffaf1" />
    </>
  );
}

type TearProps = { day: number; tearing: boolean; onFinish: () => void };

function Tear({ day, tearing, onFinish }: TearProps) {
  const id = useId();
  const edge = edges[day - 3];
  const outline = edge + 'V904 Q1144 930 1118 930 H26 Q0 930 0 904Z';
  const sheet = useRef<SVGGElement>(null);
  const crease = useRef<SVGRectElement>(null);
  const back = useRef<SVGGElement>(null);
  const light = useRef<SVGLinearGradientElement>(null);
  const stub = useRef<SVGRectElement>(null);

  useLayoutEffect(() => {
    let frame: number;
    let last: number | undefined;
    let elapsed = 0;
    function draw(now: number) {
      // A late frame must not skip a large section of the rip.
      elapsed += Math.max(0, Math.min(32, now - (last ?? now)));
      last = now;
      const t = Math.min(1, elapsed / 1050);
      if (t === 1) return onFinish();

      // The diagonal crease travels from right to left. Only the part beyond
      // the crease folds over. The last pinned corner stays still until release.
      const pull = t / .62;
      const x = (width - 85) * (1 - pull * pull * (1.65 - .65 * pull));
      const angle = 35 + 14 * t;
      const axis = `translate(${x} 0) rotate(${-angle})`;
      const lift = .78 + .17 * Math.sin(t * Math.PI);
      crease.current!.setAttribute('transform', axis);
      stub.current!.setAttribute('x', String(Math.max(0, x)));
      // Reflect the lifted paper in crease-local coordinates, foreshortening
      // its underside while keeping both faces joined along the fold.
      back.current!.setAttribute('transform',
        `${axis} scale(${-lift} 1) rotate(${angle}) translate(${-x} 0)`);
      light.current!.setAttribute('gradientTransform', axis);

      const fall = Math.max(0, (t - .62) / .38) ** 2;
      // Let the sheet leave the viewport rather than fading a large SVG layer.
      sheet.current!.setAttribute('transform',
        `translate(${-180 * fall} ${2400 * fall}) rotate(${-24 * fall})`);
      if (tearing) frame = requestAnimationFrame(draw);
    }
    // Keep a small corner curled at rest so both sides are painted before input.
    draw(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [tearing, onFinish]);

  return (
    <>
      <defs>
        <clipPath id={id + 'paper'}><rect width={width} y="6" height="924" rx="18" /></clipPath>
        <clipPath id={id + 'front'}>
          <rect ref={crease} x="-4000" y="-2500" width="4000" height="5000" transform={`translate(${width} 0)`} />
        </clipPath>
        <clipPath id={id + 'torn'}>
          <rect ref={stub} x={width} width={width} height="30" />
        </clipPath>
        <linearGradient ref={light} id={id + 'light'} gradientUnits="userSpaceOnUse" x1="0" x2="800">
          <stop stopColor="#b68570" />
          <stop offset=".025" stopColor="#f4d9c8" />
          <stop offset=".09" stopColor="#fffefa" />
          <stop offset=".5" stopColor="#ffefe5" />
          <stop offset="1" stopColor="#e7c6b7" />
        </linearGradient>
        <g id={id + 'ink'}><Print day={day} /></g>
      </defs>
      <g clipPath={`url(#${id}torn)`}>
        <Stub edge={edge} />
      </g>
      <g ref={sheet} clipPath={`url(#${id}front)`}>
        <g clipPath={`url(#${id}paper)`}>
          <image href={pad} x="-54" y="-221" width="1254" height="1254" />
          <use href={'#' + id + 'ink'} />
        </g>
        <g ref={back} transform={`translate(${width * 2} 0) scale(-1 1)`}>
          <rect x="12" y="20" width={width} height="930" rx="26" fill="#723727" fillOpacity=".13" />
          <rect x="6" y="10" width={width} height="930" rx="26" fill="#723727" fillOpacity=".16" />
          <path d={outline} fill={`url(#${id}light)`} stroke="#cba491" strokeWidth="2" />
          <use href={'#' + id + 'ink'} fillOpacity=".07" strokeOpacity=".07" />
          <path d={edge} fill="none" stroke="#fffaf0" strokeWidth="5" />
        </g>
      </g>
    </>
  );
}

export default function CalendarPaper({ day, tearing, onFinish }: TearProps) {
  return (
    <svg className="calendar-paper" viewBox="0 0 1254 1254" aria-hidden="true">
      <image href={pad} width="1254" height="1254" />
      <g transform="translate(54 221)">
        <Print day={Math.min(day + 1, 5)} />
        {day < 5 && <Tear key={day} day={day} tearing={tearing} onFinish={onFinish} />}
        {day === 5 && <Stub edge={edges[1]} />}
        {day > 3 && <Stub edge={edges[0]} />}
      </g>
    </svg>
  );
}
