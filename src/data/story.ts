import type { ShapeName } from '../lib/shapes.ts';

/** A label in the 3D picture, at a point in the form's own space. The white one marks where a person comes in. */
type Tag = { text: string; at: [x: number, y: number, z: number]; white?: true };
export type Scene = { shape: ShapeName; tags: Tag[] };
type Chapter = Scene & {
  id: string;
  name: string;
  title: string;
  text: string[];
  /** The terms people hear in meetings, in plain words. */
  terms: [term: string, meaning: string][];
  link: [label: string, href: string];
};

export const opening: Scene & { title: string; lead: string; text: string } = {
  title: 'From dust to decision',
  lead: "Sales in one system, stock in another, the rest in somebody's spreadsheet. Most projects start here, so this page does too.",
  text: 'As you scroll, nine steps show how I take that data to a decision you can defend. White marks each point where a person stays in control.',
  shape: 'dust',
  tags: [
    { text: 'Sales', at: [-0.86, 0.78, 0] },
    { text: 'Stock', at: [0.86, 0.84, 0] },
    { text: "Somebody's spreadsheet", at: [0.1, -0.92, 0.1] },
    { text: 'Which one is right?', at: [0.02, 0.32, 0.4], white: true },
  ],
};

export const chapters: Chapter[] = [
  {
    id: 'data-platforms',
    name: 'Data platforms',
    title: 'A governed home for your data',
    text: [
      'I bring your source systems into one platform and keep each record at three stages: as received, cleaned, and ready to report. Any figure can be traced back through those stages to where it came from.',
      'A record that fails a quality check is held for review, with the reason attached. Everything else continues, so one faulty entry does not delay the morning reports.',
    ],
    terms: [
      ['Lakehouse', 'A single store for files and tables, built on Microsoft Fabric and OneLake.'],
      ['Data pipelines', 'PySpark and SQL processes that load only what has changed and report any failure.'],
      ['SCD Type 2', 'Earlier versions are kept with their dates, so a past report can be reproduced.'],
      ['Row-level security', 'Each person sees only the records they are authorised to see.'],
    ],
    link: ['Case study: Two teams, one month, three revenue numbers', '/case-studies/fabric-data-platform/'],
    shape: 'layers',
    tags: [
      { text: 'As received', at: [-1.1, -0.3, 0.3] },
      { text: 'Cleaned', at: [-1.02, 0.25, 0.3] },
      { text: 'Ready to report', at: [-0.9, 0.92, 0] },
      { text: 'Held for review', at: [1.15, 0.52, 0], white: true },
    ],
  },
  {
    id: 'business-intelligence',
    name: 'Business intelligence',
    title: 'One definition for every number',
    text: [
      'Revenue, margin and utilization are defined once and agreed with the people accountable for them. Every report uses those definitions, so a leadership meeting can go straight to the decision.',
      'The monthly pack is produced automatically. That leaves time for the harder question: why one month fell short of target.',
    ],
    terms: [
      ['KPI framework', 'A written formula and a named owner for each figure.'],
      ['Profitability analytics', 'Margin by client, product or project, including those running at a loss.'],
      ['Utilization analytics', 'How working time is spent, and how much of it earns revenue.'],
      ['Management reporting', 'A month-end pack prepared without manual copying.'],
    ],
    link: ['Case study: Month-end without the all-nighter', '/case-studies/financial-reporting/'],
    shape: 'months',
    tags: [
      { text: 'Target', at: [-1.22, 0.2, 0.17] },
      { text: 'Ask why', at: [0.32, 0.2, 0.25], white: true },
    ],
  },
  {
    id: 'machine-learning',
    name: 'Machine learning',
    title: 'Predictions that state their confidence',
    text: [
      'A model learns from past cases, such as which invoices were paid late or which customers left. It then scores each new case and states how confident it is.',
      'Cases that are too close to call go to a person. Where a simple rule performs just as well, I recommend keeping the rule.',
    ],
    terms: [
      ['Predictive analytics', 'The likelihood of an outcome, early enough to act on it.'],
      ['Anomaly detection', 'The few records among thousands that need attention.'],
      ['Natural language processing', 'Free text, such as complaints, sorted by meaning.'],
      ['Optimization', 'The best plan within your limits on cost, time and stock.'],
    ],
    link: ['Case study: Where car buyers go missing', '/case-studies/automotive-sales-funnel/'],
    shape: 'split',
    tags: [
      { text: 'Pays late', at: [-0.85, -0.74, 0.42] },
      { text: 'Pays on time', at: [0.85, -0.74, -0.42] },
      { text: 'Too close to call', at: [0.1, 0.54, 0], white: true },
    ],
  },
  {
    id: 'forecasting',
    name: 'Forecasting',
    title: 'A forecast you can plan around',
    text: [
      'Next week is fairly clear, and next quarter is less so. A single figure hides that difference. I show the likely range and what drives it, such as price, season or a promotion.',
      'With the range in view, you can budget for the middle and know what either extreme would cost.',
    ],
    terms: [
      ['Baseline', 'The method you use today. A model has to outperform it to be worth adopting.'],
      ['Error range', 'How far earlier forecasts were from the result, shown beside each new one.'],
      ['Demand forecasting', 'Stock and staffing planned by product, location and week.'],
      ['Statistical modelling', 'Which factors drive a result, and by how much.'],
    ],
    link: ['How I approach predictive analytics', '/solutions/#predictive-analytics'],
    shape: 'cone',
    tags: [
      { text: 'Actual results', at: [-0.95, 0.36, 0] },
      { text: 'Forecast range', at: [0.85, 0.72, 0] },
      { text: 'You decide here', at: [-0.15, -0.44, 0], white: true },
    ],
  },
  {
    id: 'computer-vision',
    name: 'Computer vision',
    title: 'Every image held to one standard',
    text: [
      'Photographs of shelves, products or parts are checked on arrival. Unusable images are returned at once. The rest are read item by item and compared with what was agreed.',
      'When the model is uncertain, it refers the image to a reviewer. Each answer is kept and helps to train the next version.',
    ],
    terms: [
      ['Quality gate', 'Dark, blurred or repeated images are rejected before analysis.'],
      ['Product recognition', 'Which products are on the shelf, item by item.'],
      ['Defect detection', 'Scratches, dents and missing parts, found on the production line.'],
      ['Deep learning', 'Networks that learn from examples when a rule would be too complex to write.'],
    ],
    link: ['Case study: Nobody can look at every shelf photo', '/case-studies/retail-computer-vision/'],
    shape: 'shelf',
    tags: [
      { text: 'Recognised', at: [-0.88, 1.08, 0.17] },
      { text: 'Sent to a reviewer', at: [0.52, 0.56, 0.4], white: true },
    ],
  },
  {
    id: 'generative-ai',
    name: 'Generative AI',
    title: 'Answers with their source attached',
    text: [
      'Staff ask a question in plain language. The assistant searches the documents they are authorised to open, selects the relevant passages and answers from those alone.',
      'Each answer cites its source, so it can be verified in one click. If the documents hold no answer, the assistant says so.',
    ],
    terms: [
      ['Retrieval (RAG)', 'The model consults your documents before it answers.'],
      ['Large language models', 'Small or large, selected on test results and running cost.'],
      ['Prompt engineering', 'Standing instructions, versioned and tested like software.'],
      ['Access rights', 'Existing permissions apply, so nobody gains access to a restricted file.'],
    ],
    link: ['Case study: The policy everyone quotes and nobody can find', '/case-studies/knowledge-assistant/'],
    shape: 'answer',
    tags: [
      { text: 'Your documents', at: [-0.95, 1.1, 0] },
      { text: 'The answer', at: [0.76, -0.74, 0.7] },
      { text: 'The cited passage', at: [0.05, 0.52, -0.3], white: true },
    ],
  },
  {
    id: 'agentic-ai',
    name: 'Agentic AI',
    title: 'Agents that act within limits',
    text: [
      'An assistant answers questions. An agent also completes the next step, inside the limits you set. It reads an enquiry, looks up past prices and drafts the quotation. Larger tasks are divided between several agents, each with one responsibility.',
      'The limits are enforced in code. Any action that commits money or cannot be reversed waits for a person to approve it.',
    ],
    terms: [
      ['Tools', 'The systems an agent is permitted to use, listed individually.'],
      ['Multi-agent systems', 'One agent reads, one calculates, and one checks the work of both.'],
      ['Human in the loop', 'The point where a person approves, amends or rejects.'],
      ['Action log', 'A record of what was done, when and why, available for audit.'],
    ],
    link: ['Case study: Price the job before they call someone else', '/case-studies/manufacturing-quotation/'],
    shape: 'relay',
    tags: [
      { text: 'Read', at: [-0.95, 0.24, 0] },
      { text: 'Look up', at: [0.92, 0.5, -0.95] },
      { text: 'Draft', at: [0.95, 0.24, 0] },
      { text: 'Approval required', at: [0, -0.26, 0.95], white: true },
    ],
  },
  {
    id: 'evaluation-and-governance',
    name: 'Evaluation and governance',
    title: 'Reliable after launch as well',
    text: [
      'Models lose accuracy as prices, customers and markets change. An answer that was right in spring can be wrong by autumn, with no visible failure.',
      'I test on real cases before launch and continue to measure afterwards. When results leave the expected range, the owner is alerted and the last approved version can be restored.',
    ],
    terms: [
      ['AI evaluation', 'Real questions with known answers, run before every release.'],
      ['MLOps', 'Versioning, release and rollback for models, as in software engineering.'],
      ['Monitoring', 'Live results compared with the expected ones.'],
      ['AI governance', 'Who owns the model, what it may do, and who reviews it.'],
    ],
    link: ['Case study: The prompt fix that broke something else', '/case-studies/ai-evaluation/'],
    shape: 'band',
    tags: [
      { text: 'Expected range', at: [-0.8, 0.62, 0] },
      { text: 'Live results', at: [-0.8, 0.22, 0.12] },
      { text: 'Owner alerted', at: [0.62, 0.72, 0.12], white: true },
    ],
  },
  {
    id: 'decisions',
    name: 'Decision intelligence',
    title: 'It ends with your decision',
    text: [
      'Data, forecasts, documents and controls serve one purpose: a person deciding with the evidence in front of them.',
      'It is the last step shown here and the first one I ask about. Tell me which decision you want to improve, and we will work back from there.',
    ],
    terms: [],
    link: ['Discuss a decision', '/contact/'],
    shape: 'decision',
    tags: [
      { text: 'Numbers', at: [-1.1, 0.75, 0.4] },
      { text: 'Forecasts', at: [0.2, 0.78, -1.1] },
      { text: 'Documents', at: [1.15, -0.05, 0.1] },
      { text: 'Your decision', at: [0, 0.48, 0], white: true },
    ],
  },
];
