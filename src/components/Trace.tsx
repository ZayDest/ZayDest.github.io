import { useId, useState } from 'react';
import type { Diagram, Stop } from '../lib/diagram.ts';

const column = ['wide:col-start-1', 'wide:col-start-2', 'wide:col-start-3', 'wide:col-start-4', 'wide:col-start-5', 'wide:col-start-6'];
const row = ['row-start-1', 'row-start-2', 'row-start-3', 'row-start-4'];
const across = ['', '', 'wide:grid-cols-2', 'wide:grid-cols-3', 'wide:grid-cols-4', 'wide:grid-cols-5', 'wide:grid-cols-6'];

// Lines are drawn in a box of 100 units per column and row, then stretched over the grid of nodes.
const link = (a: Stop, b: Stop) => {
  const [x1, y1, x2, y2] = [a.col * 100 + 92, a.row * 100 + 50, b.col * 100 + 8, b.row * 100 + 50];
  const mid = (x1 + x2) / 2;
  return `M${x1} ${y1}C${mid} ${y1} ${mid} ${y2} ${x2} ${y2}`;
};
const path = (stops: Stop[]) => stops.slice(1).map((stop, i) => link(stops[i], stop)).join('');

const Person = ({ className = 'mr-1.5 inline-block align-[-0.15em]' }) => (
  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true" className={className}>
    <circle cx="8" cy="5" r="2.6" />
    <path d="M2.8 14c.6-3 2.7-4.4 5.2-4.4s4.6 1.4 5.2 4.4" />
  </svg>
);

type Props = Diagram & { legend: string };

/** Pick a route and follow it through a system. The ordered list carries the same content as the drawing. */
export default function Trace({ legend, columns, nodes, routes }: Props) {
  const group = useId();
  const [picked, setPicked] = useState(0);
  const { steps } = routes[picked];
  const stops = steps.map(({ at }) => nodes[at]);
  const rows = Math.max(...Object.values(nodes).map((stop) => stop.row)) + 1;

  return (
    <div className="panel p-5 sm:p-7">
      <fieldset>
        <legend className="mb-3 text-[0.9375rem] text-muted">{legend}</legend>
        <div className="flex flex-col gap-2 md:flex-row md:flex-wrap">
          {routes.map(({ name }, i) => (
            <label
              key={name}
              className="flex min-h-11 cursor-pointer items-center rounded-lg border border-line bg-bg px-4 py-2 leading-snug font-medium text-muted hover:border-edge hover:text-text has-checked:border-text has-checked:bg-raised has-checked:text-text forced-colors:has-checked:bg-[Highlight] has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-text"
            >
              <input type="radio" name={group} checked={i === picked} onChange={() => setPicked(i)} className="sr-only" />
              {name}
            </label>
          ))}
        </div>
      </fieldset>

      <div aria-hidden="true" className="mt-8 hidden wide:block">
        <div className={`grid text-center text-sm text-faint ${across[columns.length]}`}>
          {columns.map((name) => <span key={name}>{name}</span>)}
        </div>
        <div className="relative mt-2">
          <svg viewBox={`0 0 ${columns.length * 100} ${rows * 100}`} preserveAspectRatio="none" fill="none" className="absolute inset-0 size-full">
            {routes.map((route) => (
              <path key={route.name} d={path(route.steps.map(({ at }) => nodes[at]))} className="stroke-edge" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
            ))}
            <path d={path(stops)} className="stroke-faint" strokeWidth="2" vectorEffect="non-scaling-stroke" />
            <path d={path(stops)} className="flow stroke-text" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <div className={`relative grid auto-rows-[5.25rem] ${across[columns.length]}`}>
            {Object.entries(nodes).map(([id, stop]) => {
              const on = stops.includes(stop);
              const look = !on
                ? 'border-line bg-surface text-faint'
                : stop.person
                  ? 'border-solid bg-solid font-semibold text-on-solid'
                  : 'border-faint bg-raised font-medium text-text';
              return (
                <div key={id} className={`mx-[8%] my-3.5 flex items-center justify-center gap-1.5 rounded-lg border px-2 text-center text-sm leading-tight transition-colors duration-300 ${look} ${column[stop.col]} ${row[stop.row]}`}>
                  <span>{stop.person && <Person />}{stop.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <ol className={`mt-7 wide:mt-4 wide:grid wide:border-t wide:border-line wide:pt-5 ${across[columns.length]}`}>
        {steps.map(({ at, text }, i) => (
          <li
            key={at}
            className={`relative pb-6 pl-10 before:absolute before:top-7 before:bottom-0 before:left-[0.8125rem] before:w-px before:bg-edge last:pb-0 last:before:hidden wide:row-start-1 wide:px-3 wide:pb-0 wide:before:hidden ${column[nodes[at].col]}`}
          >
            <span
              aria-hidden="true"
              className={`absolute top-0 left-0 grid size-[1.6875rem] place-items-center rounded-full border text-xs font-semibold wide:hidden ${nodes[at].person ? 'border-solid bg-solid text-on-solid' : 'border-edge bg-raised text-text'}`}
            >
              {nodes[at].person ? <Person className="" /> : i + 1}
            </span>
            <strong className="block font-semibold wide:text-sm">{nodes[at].person && <span className="sr-only">Person: </span>}{nodes[at].label}</strong>
            <span className="mt-1 block max-w-prose text-[0.9375rem] leading-normal text-muted wide:text-sm">{text}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
