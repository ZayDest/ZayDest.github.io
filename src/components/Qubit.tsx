import { useEffect, useRef, useState } from 'react';

/** One simulated qubit. Turning it sets the odds, and each measurement returns only a 0 or a 1. */
export default function Qubit() {
  const [angle, setAngle] = useState(70);
  const slider = useRef<HTMLInputElement>(null);
  // On a slow line somebody may have moved it before this was ready.
  useEffect(() => { setAngle(Number(slider.current!.value)); }, []);
  const [seen, setSeen] = useState({ ones: 0, runs: 0 });

  const chance = Math.sin((angle * Math.PI) / 360) ** 2;
  const share = seen.runs ? seen.ones / seen.runs : 0;
  const error = seen.runs ? Math.sqrt((chance * (1 - chance)) / seen.runs) : 0;
  const percent = (value: number) => `${(value * 100).toFixed(value * 100 < 10 ? 1 : 0)}%`;
  const tip = { x: 130 + 100 * Math.sin((angle * Math.PI) / 180), y: 130 - 100 * Math.cos((angle * Math.PI) / 180) };

  const measure = (runs: number) => {
    let ones = 0;
    for (let i = 0; i < runs; i++) if (Math.random() < chance) ones++;
    setSeen({ ones: seen.ones + ones, runs: seen.runs + runs });
  };

  return (
    <div className="panel grid items-center gap-x-14 gap-y-8 p-6 sm:p-9 md:grid-cols-[16rem_1fr] wide:grid-cols-[19rem_1fr] wide:p-12">
      <svg viewBox="0 0 260 260" role="img" aria-label={`A qubit turned ${angle} degrees away from 0`} className="mx-auto w-full max-w-72" fill="none">
        <circle cx="130" cy="130" r="100" className="stroke-faint" strokeWidth="1.5" />
        <ellipse cx="130" cy="130" rx="100" ry="26" className="stroke-edge" strokeWidth="1.5" />
        <path d="M130 30V230" className="stroke-edge" strokeWidth="1.5" />
        <path d={`M130 130L${tip.x} ${tip.y}`} className="stroke-text" strokeWidth="3" strokeLinecap="round" />
        <circle cx={tip.x} cy={tip.y} r="8" className="fill-text" />
        <g className="fill-muted" fontSize="17" fontWeight="600" textAnchor="middle">
          <text x="130" y="20">0</text>
          <text x="130" y="254">1</text>
        </g>
      </svg>

      <div className="max-w-[40rem]">
        <label className="block font-medium" htmlFor="angle">Turn the qubit from 0 towards 1</label>
        <input
          ref={slider}
          id="angle"
          type="range"
          min="0"
          max="180"
          value={angle}
          aria-valuetext={`${angle} degrees, ${percent(chance)} chance of reading 1`}
          onChange={(event) => {
            setAngle(Number(event.target.value));
            setSeen({ ones: 0, runs: 0 });
          }}
          className="mt-1 w-full"
        />
        <p className="mt-1 text-[1.375rem] font-semibold tracking-tight">
          Theory says <strong>{percent(chance)}</strong> of measurements read 1.
        </p>

        <div className="mt-6 flex flex-wrap gap-2.5 max-wide:*:w-full">
          <button type="button" className="btn btn-quiet" onClick={() => measure(1)}>Measure once</button>
          <button type="button" className="btn btn-main" onClick={() => measure(100)}>Measure 100 times</button>
          <button type="button" className="btn text-muted hover:text-text" onClick={() => setSeen({ ones: 0, runs: 0 })}>Start again</button>
        </div>

        <svg viewBox="0 0 640 40" className="mt-8 w-full" aria-hidden="true">
          <rect y="16" width="640" height="8" rx="4" className="fill-line" />
          <rect y="16" width={share * 640} height="8" rx="4" className="fill-text" />
          <path d={`M${3 + chance * 634} 4V36`} className="stroke-text" strokeWidth="2.5" />
        </svg>
        <p role="status" className="mt-3 min-h-[3.2em] text-[0.9375rem] text-muted">
          {seen.runs === 0
            ? 'No measurements yet. The upright line marks what theory predicts.'
            : `The bar is your result: ${percent(share)} of ${seen.runs.toLocaleString('en-GB')} ${seen.runs === 1 ? 'measurement' : 'measurements'} read 1. The upright line is what theory predicts. At this many runs, an estimate is typically off by about ${(error * 100).toFixed(1)} percentage points.`}
        </p>
      </div>
    </div>
  );
}
