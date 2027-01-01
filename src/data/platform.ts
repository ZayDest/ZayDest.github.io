import type { Diagram } from '../lib/diagram.ts';

// The home page drawing: three business questions that share one platform.
export const platform: Diagram = {
  columns: ['Sources', 'Intake', 'Storage', 'Meaning', 'Reasoning', 'Decision'],
  nodes: {
    erp: { label: 'Finance and ERP', col: 0, row: 0 },
    docs: { label: 'Documents and email', col: 0, row: 1 },
    pipe: { label: 'Checked pipelines', col: 1, row: 0 },
    parse: { label: 'Document reading', col: 1, row: 1 },
    lake: { label: 'Lakehouse', col: 2, row: 0 },
    index: { label: 'Search index', col: 2, row: 1 },
    semantic: { label: 'Shared definitions', col: 3, row: 0 },
    access: { label: 'Permission filter', col: 3, row: 1 },
    model: { label: 'Forecast model', col: 4, row: 0 },
    llm: { label: 'Language model', col: 4, row: 1 },
    leader: { label: 'A person decides', col: 5, row: 0, person: true },
    reader: { label: 'Reader checks source', col: 5, row: 1, person: true },
  },
  routes: [
    {
      name: 'Which projects are losing margin?',
      steps: [
        { at: 'erp', text: 'Cost, revenue and time records come from the systems that own them.' },
        { at: 'pipe', text: 'Rows that fail a check are held back and reported before they reach a chart.' },
        { at: 'lake', text: 'Every version of a record is kept, so last quarter can be reproduced.' },
        { at: 'semantic', text: 'Margin is defined once, with access rules, so two teams get one answer.' },
        { at: 'model', text: 'Projects drifting from plan are flagged, with the cost lines that moved.' },
        { at: 'leader', text: 'A project lead sees the risk early and chooses what to do about it.' },
      ],
    },
    {
      name: 'What does the contract say about delays?',
      steps: [
        { at: 'docs', text: 'The signed contract, two amendments and the email that moved a date.' },
        { at: 'parse', text: 'Clauses and tables are extracted along with their page positions.' },
        { at: 'index', text: 'Clauses can be found by exact wording and by meaning. Legal terms need both.' },
        { at: 'access', text: "Anything this person is not allowed to open is removed first." },
        { at: 'llm', text: 'The answer is written from those clauses only, and each one is cited.' },
        { at: 'reader', text: 'The reader opens the clause beside the answer and judges it for themselves.' },
      ],
    },
    {
      name: 'Can we quote this job by Friday?',
      steps: [
        { at: 'docs', text: 'A customer enquiry arrives by email with a drawing attached.' },
        { at: 'parse', text: 'Quantities, materials and dates are read. Unclear ones are marked as unknown.' },
        { at: 'lake', text: 'Past jobs, current rates and lead times come from governed tables.' },
        { at: 'semantic', text: 'Margin floors and discount limits are rules the agent has to follow.' },
        { at: 'llm', text: 'An agent assembles the draft and lists every assumption it made.' },
        { at: 'leader', text: 'An estimator checks it, edits it and sends it. The agent has no send button.' },
      ],
    },
  ],
};
