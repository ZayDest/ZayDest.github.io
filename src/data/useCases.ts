import type { Scene } from './story.ts';

// Work you have delivered, taken from your résumé. Describe clients by type and never by name, and leave out
// the names of their systems. Add a figure only when you can prove it and are cleared to publish it.
type UseCase = Scene & {
  id: string;
  /** The kind of work, shown above the title. */
  name: string;
  title: string;
  problem: string;
  built: string;
  /** The whole route from the first record to the person who uses the result. The last step is that person's. */
  steps: [name: string, text: string][];
  result: string;
  tools: string[];
  /** Something on this site that goes deeper into the same kind of problem. */
  more?: [label: string, href: string];
};

export const opening: Scene & { title: string; lead: string; text: string } = {
  title: 'Use cases I’ve solved',
  lead: 'Eight business problems, each shown from start to finish: what stood in the way, how I solved it, and what it made possible.',
  text: 'Clients stay unnamed. In each picture, maroon marks the point where a person takes over.',
  shape: 'decision',
  tags: [
    { text: 'A decision', at: [0, 0.47, 0], person: true },
  ],
};

export const useCases: UseCase[] = [
  {
    id: 'data-platform',
    name: 'Data platform',
    title: 'One platform in place of scattered sources',
    problem:
      'When large data sources sit apart, every new question begins with collecting the data again, and two teams can report different figures for the same month.',
    built:
      'I led the development of a unified platform on Microsoft Fabric that covers storage, processing and analytics. On top of it I developed Power BI dashboards that share one data model, with each business area responsible for its own data.',
    steps: [
      ['Collect', 'Large data sources feed a single platform.'],
      ['Process', 'Storage and processing both run inside Microsoft Fabric.'],
      ['Model', 'One data model serves every business area.'],
      ['Report', 'Power BI dashboards read from that model.'],
      ['Decide', 'Teams discuss the same figures.'],
    ],
    result: 'Storage, processing and analytics share one platform, and the dashboards draw on the same definitions.',
    tools: ['Microsoft Fabric', 'Power BI', 'Data mesh'],
    more: ['How I would design it today', '/case-studies/fabric-data-platform/'],
    shape: 'layers',
    tags: [
      { text: 'Storage', at: [-1.25, -0.92, 0.72] },
      { text: 'Analytics', at: [-0.96, 0.66, 0.5] },
      { text: 'Data owner', at: [1.14, 0.25, -0.81], person: true },
    ],
  },
  {
    id: 'kpi-warehouse',
    name: 'Data warehouse and KPIs',
    title: 'Five systems, one set of KPIs',
    problem:
      'Hotel, restaurant and finance systems each record one part of the business. Until those records are joined, nobody can see how the whole is performing.',
    built:
      'I built a data warehouse that integrates five source systems, using Amazon S3, Redshift and PySpark for analytics at scale. I then engineered the critical KPIs in Python and SQL.',
    steps: [
      ['Collect', 'Records from five systems arrive in Amazon S3.'],
      ['Process', 'PySpark prepares them at scale.'],
      ['Store', 'Redshift holds them in one warehouse.'],
      ['Measure', 'Python and SQL calculate each KPI.'],
      ['Decide', 'Leaders follow the results in Tableau.'],
    ],
    result: 'One KPI framework covers all five systems. The Tableau dashboards respond faster and show current figures.',
    tools: ['Amazon S3', 'Amazon Redshift', 'PySpark', 'Python', 'SQL', 'Tableau'],
    more: ['How I would automate the month-end pack', '/case-studies/financial-reporting/'],
    shape: 'store',
    tags: [
      { text: 'Five systems', at: [0, 0.93, -0.55] },
      { text: 'One set of KPIs', at: [0, -0.64, 0.3], person: true },
    ],
  },
  {
    id: 'dashboard-copilot',
    name: 'Generative AI',
    title: 'A dashboard that takes questions',
    problem:
      'A dashboard answers the questions its author expected. The next question usually becomes a request to the data team, followed by a wait.',
    built:
      'I designed an AI copilot for self-service dashboards. It lets people query the data and explore the charts as their questions develop.',
    steps: [
      ['Ask', 'Someone puts a question to the dashboard.'],
      ['Query', 'The copilot finds the figures that answer it.'],
      ['Show', 'The answer appears as a chart.'],
      ['Explore', 'The reader follows up with the next question.'],
    ],
    result: 'The design lets teams follow a question through to its answer themselves, without waiting for a new report.',
    tools: ['Generative AI', 'Self-service analytics'],
    more: ['How I would build an assistant that cites its sources', '/case-studies/knowledge-assistant/'],
    shape: 'ask',
    tags: [
      { text: 'The answer, as a chart', at: [0, 0.99, -0.15] },
      { text: 'How did March compare?', at: [0, -0.44, 0.62], person: true },
    ],
  },
  {
    id: 'ai-agent',
    name: 'Agentic AI',
    title: 'An AI agent that works from live data',
    problem:
      'Decisions are delayed when someone must first gather the latest data, analyse it and write up what it means.',
    built:
      'I built a custom AI agent in Microsoft Fabric. It combines large language models with real-time data ingestion and analytics.',
    steps: [
      ['Ingest', 'New data arrives in real time.'],
      ['Analyse', 'Microsoft Fabric turns it into current figures.'],
      ['Reason', 'A language model works out what they mean.'],
      ['Act', 'Routine steps run automatically.'],
      ['Decide', 'People make the decisions that need judgement.'],
    ],
    result: 'Routine work is automated, and decisions draw on current data.',
    tools: ['Microsoft Fabric', 'Large language models', 'Real-time ingestion'],
    more: ['How I would test an AI feature before release', '/case-studies/ai-evaluation/'],
    shape: 'relay',
    tags: [
      { text: 'Live data', at: [0, -0.17, -1.02] },
      { text: 'Analysis', at: [1.02, -0.05, 0] },
      { text: 'People decide', at: [0, -0.15, 1.02], person: true },
    ],
  },
  {
    id: 'workforce-planning',
    name: 'Predictive analytics',
    title: 'Seeing the next vacancy before it opens',
    problem:
      'Retirements and promotions leave gaps that take time to fill. Planning often starts only once the role is already empty.',
    built:
      'I created a machine learning model in Python and TensorFlow that predicts recruitment, retirement and promotion trends.',
    steps: [
      ['Learn', 'The model studies past workforce records.'],
      ['Predict', 'It estimates how many people will join, move up and retire.'],
      ['Plan', 'HR prepares for the roles that will open.'],
    ],
    result: 'Workforce planning can start from expected changes, ahead of the vacancies they create.',
    tools: ['Python', 'TensorFlow'],
    more: ['How I approach predictive analytics', '/solutions/#predictive-analytics'],
    shape: 'crew',
    tags: [
      { text: 'Plan for this role', at: [0, 0.215, -0.23], person: true },
    ],
  },
  {
    id: 'jewellery-stock',
    name: 'Forecasting',
    title: 'The right stock for a jewellery shop',
    problem: 'In jewellery, each unsold piece ties up capital, and each missing one can cost a sale.',
    built:
      'I developed an inventory forecasting system based on multivariate time series. It reads several signals together, where a basic forecast would only extend past sales.',
    steps: [
      ['Gather', 'Past sales and related signals are lined up by date.'],
      ['Forecast', 'The model estimates demand from all of them together.'],
      ['Order', 'The shop buys for the demand it expects.'],
    ],
    result: 'Buying decisions can start from a forecast of demand.',
    tools: ['Multivariate time series', 'Demand forecasting'],
    more: ['How I approach predictive analytics', '/solutions/#predictive-analytics'],
    shape: 'gems',
    tags: [
      { text: 'Sold', at: [-1.2, 0.28, 0] },
      { text: 'Order these', at: [0.4, 0.94, 0], person: true },
    ],
  },
  {
    id: 'helmet-detection',
    name: 'Computer vision',
    title: 'Spotting the missing helmet',
    problem: 'A helmet rule protects people only when it is followed, and one supervisor cannot watch everyone.',
    built: 'I implemented a helmet detection system that uses computer vision to support workplace safety and compliance.',
    steps: [
      ['See', 'A camera image comes in.'],
      ['Detect', 'The model finds each person and looks for a helmet.'],
      ['Flag', 'Anyone without one is marked.'],
      ['Act', 'A supervisor steps in.'],
    ],
    result: 'Missing helmets are detected automatically, which supports both safety and compliance.',
    tools: ['Computer vision', 'Object detection'],
    more: ['How I would check images at scale', '/case-studies/retail-computer-vision/'],
    shape: 'helmets',
    tags: [
      { text: 'No helmet: step in', at: [0.8, 0.52, 0.3], person: true },
    ],
  },
  {
    id: 'interview-practice',
    name: 'Natural language processing',
    title: 'Mock interviews, real feedback',
    problem: 'Candidates often rehearse alone and rarely learn how their answers come across.',
    built:
      'I created an AI assessor for mock interviews. It uses natural language processing and deep learning to judge each response.',
    steps: [
      ['Answer', 'The candidate responds to an interview question.'],
      ['Read', 'Language processing picks out what was said.'],
      ['Assess', 'A deep learning model evaluates the response.'],
      ['Improve', 'The candidate sees what to work on.'],
    ],
    result: 'Every response is assessed by the same standard, so candidates know where to improve.',
    tools: ['Natural language processing', 'Deep learning'],
    shape: 'voice',
    tags: [
      { text: 'Practise this one', at: [0.84, 0.71, 0.24], person: true },
    ],
  },
];
