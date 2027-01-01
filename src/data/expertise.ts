import type { ShapeName } from '../lib/shapes.ts';

// What you offer as professional expertise. Each field has a 3D picture and ends with a use case that shows it.
export const expertise: { id: string; name: string; line: string; skills: string[]; proof: [label: string, href: string]; shape: ShapeName }[] = [
  {
    id: 'artificial-intelligence',
    name: 'Artificial intelligence',
    line: "Language models applied to real documents and systems, with tests that show where they fail.",
    skills: [
      'Generative AI', 'Agentic AI', 'Large language models', 'Retrieval-augmented generation', 'Multi-agent systems',
      'AI evaluation frameworks', 'AI governance', 'Prompt engineering', 'Human-in-the-loop systems', 'Enterprise AI assistants',
    ],
    proof: ['Use case: An AI agent that works from live data', '/case-studies/#ai-agent'],
    shape: 'answer',
  },
  {
    id: 'data-science',
    name: 'Data science and machine learning',
    line: 'Models chosen for the decision they support, and compared with the simplest method that could do the job.',
    skills: [
      'Predictive analytics', 'Statistical modelling', 'Deep learning', 'Natural language processing', 'Computer vision',
      'Forecasting', 'Anomaly detection', 'Optimization', 'Model evaluation', 'MLOps',
    ],
    proof: ['Use case: Seeing the next vacancy before it opens', '/case-studies/#workforce-planning'],
    shape: 'split',
  },
  {
    id: 'data-engineering',
    name: 'Enterprise data engineering',
    line: 'The platform underneath: ingestion, history, quality and who is allowed to see what.',
    skills: [
      'Microsoft Fabric', 'Azure AI Foundry', 'OneLake', 'Amazon S3 and Redshift', 'Lakehouse architecture', 'PySpark', 'Apache Spark', 'SQL', 'Data pipelines',
      'ETL and ELT', 'SCD Type 2', 'Data quality and governance', 'Enterprise data modelling', 'Row-level security',
    ],
    proof: ['Use case: One platform in place of scattered sources', '/case-studies/#data-platform'],
    shape: 'layers',
  },
  {
    id: 'decision-intelligence',
    name: 'Business and decision intelligence',
    line: 'The figures leaders act on, from an agreed definition through to the monthly pack.',
    skills: [
      'Financial analytics', 'Enterprise KPI frameworks', 'Revenue and profitability analytics', 'Resource utilization analytics',
      'Executive dashboards', 'Power BI and Tableau', 'Business performance monitoring', 'Automated management reporting',
    ],
    proof: ['Use case: Five systems, one set of KPIs', '/case-studies/#kpi-warehouse'],
    shape: 'months',
  },
];

// Topics you study. The site keeps these apart from the expertise above.
export const interests = [
  'Quantum AI', 'Quantum machine learning', 'Reinforcement learning', 'Autonomous AI agents', 'Small language models',
  'Edge AI', 'Multimodal AI', 'AI reasoning systems', 'Responsible AI',
];
