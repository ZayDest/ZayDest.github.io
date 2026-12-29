import { useId, useState } from 'react';
import type { Diagram, Stop } from '../lib/diagram.ts';

const COL = 200;
const ROW = 92;
const x = (stop: Stop) => stop.col * COL + COL / 2;
const y = (stop: Stop) => stop.row * ROW + 92;

// Lines run level through each stop and bend halfway between columns, which keeps the labels clear.
const bend = (a: Stop, b: Stop) => {
  const mid = (x(a) + x(b)) / 2;
  return `L${mid - 34} ${y(a)}C${mid} ${y(a)} ${mid} ${y(b)} ${mid + 34} ${y(b)}L${x(b)} ${y(b)}`;
};
const path = (stops: Stop[]) => stops.slice(1).reduce((d, stop, i) => d + bend(stops[i], stop), `M${x(stops[0])} ${y(stops[0])}`);

const start = ['wide:col-start-1', 'wide:col-start-2', 'wide:col-start-3', 'wide:col-start-4', 'wide:col-start-5', 'wide:col-start-6'];
const across = ['', '', 'wide:grid-cols-2', 'wide:grid-cols-3', 'wide:grid-cols-4', 'wide:grid-cols-5', 'wide:grid-cols-6'];

type Props = Diagram & { legend: string };

/** Pick a route and follow it through a system. The ordered list carries the same content as the drawing. */
export default function Trace({ legend, columns, nodes, routes }: Props) {
  const group = useId();
  const [picked, setPicked] = useState(0);
  const { steps } = routes[picked];
  const stops = steps.map(({ at }) => nodes[at]);
  const last = Math.max(...Object.values(nodes).map(({ row }) => row));

  return (
    <div>
      <fieldset className="flex flex-col gap-x-10 gap-y-1 wide:flex-row wide:flex-wrap">
        <legend className="mb-2 text-soft">{legend}</legend>
        {routes.map(({ name }, i) => (
          <label key={name} className="flex min-h-11 cursor-pointer items-center gap-3 text-xl leading-tight font-semibold">
            <input
              type="radio"
              name={group}
              checked={i === picked}
              onChange={() => setPicked(i)}
              className="size-6 shrink-0 cursor-pointer appearance-none rounded-full border-[3px] border-ink checked:border-[8px]"
            />
            <span className={i === picked ? '' : 'text-soft'}>{name}</span>
          </label>
        ))}
      </fieldset>

      <svg
        aria-hidden="true"
        viewBox={`0 0 ${columns.length * COL} ${last * ROW + 128}`}
        className="mt-6 hidden w-full overflow-visible wide:block"
        fill="none"
        fontSize="17"
        textAnchor="middle"
      >
        {columns.map((name, i) => (
          <text key={name} x={i * COL + COL / 2} y="20" className="fill-soft">{name}</text>
        ))}
        {routes.map(({ name, steps }) => (
          <path key={name} d={path(steps.map(({ at }) => nodes[at]))} className="stroke-line" strokeWidth="3" />
        ))}
        <path d={`M-1200 ${y(stops[0])}H${x(stops[0])}`} className="stroke-ink" strokeWidth="16" />
        <path key={picked} d={path(stops)} pathLength="1" className="ribbon stroke-ink" strokeWidth="16" strokeLinejoin="round" />
        <g key={`pulse-${picked}`} className="pulse fill-ground">
          {[0, 1.7, 3.4].map((wait) => (
            <circle key={wait} r="4">
              <animateMotion path={path(stops)} dur="5.1s" begin={`${-wait}s`} repeatCount="indefinite" />
            </circle>
          ))}
        </g>
        {Object.entries(nodes).map(([id, stop]) => {
          const on = stops.includes(stop);
          return (
            <g key={id}>
              <circle
                cx={x(stop)}
                cy={y(stop)}
                r={stop.person ? 17 : on ? 13 : 7}
                strokeWidth={on ? 7 : 3}
                className={`${stop.person ? 'fill-sign' : 'fill-ground'} ${on ? 'stroke-ink' : 'stroke-line'}`}
              />
              <text x={x(stop)} y={y(stop) - 29} className={on ? 'fill-ink' : 'fill-soft'} fontWeight={on ? 700 : 400}>
                {stop.label}
              </text>
            </g>
          );
        })}
      </svg>

      <ol className={`stops across mt-6 wide:mt-2 wide:grid wide:gap-x-8 ${across[columns.length]}`}>
        {steps.map(({ at, text }) => (
          <li key={at} className={`${nodes[at].person ? 'person' : ''} wide:row-start-1 ${start[nodes[at].col]}`}>
            <strong className="block font-bold wide:sr-only">{nodes[at].label}</strong>
            <span className="block max-w-prose text-base leading-snug">{text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
