export type Stop = { label: string; col: number; row: number; person?: boolean };
export type Diagram = {
  columns: string[];
  nodes: Record<string, Stop>;
  routes: { name: string; steps: { at: string; text: string }[] }[];
};

/** Returns what is wrong with a diagram, so a typo fails the build with a readable message. */
export function diagramErrors({ columns, nodes, routes }: Diagram): string[] {
  const errors: string[] = [];
  for (const [id, { col }] of Object.entries(nodes)) {
    if (col >= columns.length) errors.push(`"${id}" is in column ${col}, but the last column is ${columns.length - 1}`);
  }
  for (const { name, steps } of routes) {
    let last = -1;
    for (const { at } of steps) {
      const node = nodes[at];
      if (!node) errors.push(`"${name}" stops at "${at}", which is not in nodes`);
      else if (node.col <= last) errors.push(`"${name}" must move right at every step, but "${at}" does not`);
      else last = node.col;
    }
  }
  return errors;
}
