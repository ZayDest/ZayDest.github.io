import { useState } from 'react';

/** One simulated qubit. Turning it sets the odds, and each measurement returns only a 0 or a 1. */
export default function Qubit() {
  const [angle, setAngle] = useState(70);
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
    <div className="grid items-center gap-x-16 gap-y-8 wide:grid-cols-[20rem_1fr]">
      <svg viewBox="0 0 260 260" role="img" aria-label={`A qubit turned ${angle} degrees away from 0`} className="mx-auto w-full max-w-72" fill="none">
        <circle cx="130" cy="130" r="100" className="stroke-ink" strokeWidth="3" />
        <ellipse cx="130" cy="130" rx="100" ry="26" className="stroke-line" strokeWidth="2" />
        <path d="M130 30V230" className="stroke-line" strokeWidth="2" />
        <path d={`M130 130L${tip.x} ${tip.y}`} className="stroke-ink" strokeWidth="10" strokeLinecap="round" />
        <circle cx={tip.x} cy={tip.y} r="13" className="fill-ground stroke-ink" strokeWidth="7" />
        <g className="fill-ink" fontSize="20" fontWeight="700" textAnchor="middle">
          <text x="130" y="20">0</text>
          <text x="130" y="254">1</text>
        </g>
      </svg>

      <div className="max-w-[40rem]">
        <label className="block text-xl font-semibold" htmlFor="angle">Turn the qubit from 0 towards 1</label>
        <input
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
          className="mt-3 h-11 w-full cursor-pointer accent-ink"
        />
        <p className="mt-1 text-xl">
          Theory says it reads 1 <strong>{percent(chance)}</strong> of the time.
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="button" onClick={() => measure(1)}>Measure once</button>
          <button type="button" className="button" onClick={() => measure(100)}>Measure 100 times</button>
          <button type="button" className="link min-h-12 cursor-pointer px-2" onClick={() => setSeen({ ones: 0, runs: 0 })}>Start again</button>
        </div>

        <svg viewBox="0 0 640 56" className="mt-7 w-full" aria-hidden="true">
          <rect y="22" width="640" height="16" className="fill-line" />
          <rect y="22" width={share * 640} height="16" className="fill-ink" />
          <path d={`M${3 + chance * 634} 10V50`} className="stroke-ink" strokeWidth="5" />
        </svg>
        <p role="status" className="mt-1 min-h-[3.2em]">
          {seen.runs === 0
            ? 'No measurements yet. The upright line marks what theory predicts.'
            : `You measured ${seen.runs.toLocaleString('en-GB')} ${seen.runs === 1 ? 'time' : 'times'} and read 1 in ${percent(share)} of them. At this many runs, an estimate is typically off by about ${(error * 100).toFixed(1)} percentage points.`}
        </p>
      </div>
    </div>
  );
}
