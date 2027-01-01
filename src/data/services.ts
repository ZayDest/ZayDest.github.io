import type { ShapeName } from '../lib/shapes.ts';

export const engagementTypes = [
  'AI consulting',
  'Project implementation',
  'Technical advisory',
  'AI product development',
  'Strategic collaboration',
  'Data platform modernization',
  'Speaking and mentoring',
] as const;

type Service = {
  id: string;
  name: string;
  /** The situation a client would recognize, in their words. */
  when: string;
  problem: string;
  solution: string;
  value: string;
  industries: string;
  deliverables: string[];
  stack: string;
  engagement: (typeof engagementTypes)[number];
  /** Where this site shows the same kind of work. */
  proof: [label: string, href: string];
  /** The 3D picture that shows what the service does. */
  shape: ShapeName;
};

export const services: Service[] = [
  {
    id: 'ai-transformation',
    name: 'Enterprise AI transformation',
    when: 'You fund several AI pilots and must choose which to keep.',
    problem: "Departments run their own pilots, leadership cannot compare them, and most of them stop at the demo.",
    solution:
      'An AI readiness assessment, then a short list of use cases scored on value, data readiness and risk. The roadmap that follows names owners and covers the platform, governance and how teams will adopt it.',
    value: 'Budget goes to the few ideas that can reach production. The others are dropped early, with a reason.',
    industries: 'Professional services, banking, insurance, manufacturing, public sector',
    deliverables: ['Readiness assessment', 'Scored list of use cases', 'AI strategy and roadmap', 'Governance model', 'Adoption plan'],
    stack: 'Microsoft Fabric, Azure AI Foundry, Power BI, and the cloud and identity setup you already have',
    engagement: 'AI consulting',
    proof: ['All eight use cases', '/case-studies/'],
    shape: 'funnel',
  },
  {
    id: 'agentic-automation',
    name: 'Agentic AI automation',
    when: 'A skilled team spends its day moving information between systems.',
    problem: 'Work waits in inboxes while people copy details from email to ERP to spreadsheet. Scripted automation breaks as soon as the input varies.',
    solution:
      'Agents that read a request, call approved tools and prepare the result. What each agent may do is limited in code, and any step with consequences waits for a person.',
    value: 'Shorter queues, a record of every action, and people working on the exceptions.',
    industries: 'Manufacturing, logistics, shared services, finance operations',
    deliverables: ['Process map and shortlist', 'Agent and tool design', 'Approval and escalation rules', 'Evaluation suite', 'Production rollout'],
    stack: 'Azure AI Foundry, large language models, Python, SQL, ERP and CRM APIs',
    engagement: 'Project implementation',
    proof: ['Use case: An AI agent that works from live data', '/case-studies/#ai-agent'],
    shape: 'relay',
  },
  {
    id: 'knowledge-intelligence',
    name: 'Enterprise knowledge intelligence',
    when: 'The answer is in a document that nobody can find.',
    problem: 'Policies, contracts and reports are spread over drives and inboxes. Staff ask a colleague, or work from an old version.',
    solution:
      'An assistant that answers from your documents, cites the passage and uses only what the reader is allowed to open. Document processing pulls fields out of contracts and forms.',
    value: 'Answers people can check, and a list of what your documentation is missing.',
    industries: 'Insurance, legal and compliance teams, engineering, public sector',
    deliverables: ['Content and permission audit', 'Search design', 'Assistant with citations', 'Test set of real questions', 'Operating guide'],
    stack: 'Azure AI Foundry, Azure AI Search, retrieval-augmented generation, Python, SharePoint',
    engagement: 'Project implementation',
    proof: ['Design: Policies that staff quote from memory', '/case-studies/knowledge-assistant/'],
    shape: 'answer',
  },
  {
    id: 'data-platform',
    name: 'Data platform modernization',
    when: 'Two teams report different numbers for the same month.',
    problem: 'Data is copied through scripts and spreadsheets. Loads fail without anyone noticing, and old versions are overwritten.',
    solution:
      'A governed lakehouse on Microsoft Fabric or your current cloud, with reusable pipelines, quality checks, history, and one semantic model for reporting.',
    value: 'One set of numbers, reports that can be reproduced, and a base that AI projects can build on.',
    industries: 'Professional services, retail, manufacturing, financial services',
    deliverables: ['Architecture and migration plan', 'Lakehouse and pipelines', 'Quality rules and monitoring', 'Semantic model with row-level security', 'Handover and training'],
    stack: 'Microsoft Fabric, OneLake, PySpark, Delta Lake, SQL, Power BI',
    engagement: 'Data platform modernization',
    proof: ['Use case: One platform in place of scattered sources', '/case-studies/#data-platform'],
    shape: 'layers',
  },
  {
    id: 'predictive-analytics',
    name: 'Predictive analytics',
    when: "Planning still starts from last year’s spreadsheet.",
    problem: 'Demand and sales are estimated by adding a percentage to last year. Unusual patterns are found after they have already cost money.',
    solution:
      "Forecasting, customer and anomaly models, each compared with the simple method you use today. If a model does not improve on it, I will tell you.",
    value: 'Stock, staffing and sales decisions made with a known error range instead of a single guess.',
    industries: 'Retail, consumer goods, automotive, energy, financial services',
    deliverables: ['Data and baseline review', 'Tested model with error analysis', 'Scheduled scoring pipeline', 'Dashboard or system integration', 'Monitoring and retraining plan'],
    stack: 'Python, scikit-learn, PySpark, Microsoft Fabric, Power BI',
    engagement: 'Project implementation',
    proof: ['Use case: The right stock for a jewellery shop', '/case-studies/#jewellery-stock'],
    shape: 'cone',
  },
  {
    id: 'computer-vision',
    name: 'Computer vision',
    when: 'The result of an inspection depends on the inspector.',
    problem: "Shelf photos, products or parts are inspected by hand. It is slow, and two inspectors can give two answers.",
    solution:
      'Image quality gates, product recognition and defect detection. Uncertain cases go to a reviewer, and their answers improve the next version.',
    value: 'The same standard applied to every image, with evidence behind each decision.',
    industries: 'Consumer goods, retail, manufacturing, logistics',
    deliverables: ['Image audit and labelling guide', 'Detection and recognition models', 'Review screen for uncertain cases', 'Accuracy report by product', 'Cloud deployment'],
    stack: 'Python, TensorFlow, OpenCV, Azure',
    engagement: 'Project implementation',
    proof: ['Use case: Spotting the missing helmet', '/case-studies/#helmet-detection'],
    shape: 'shelf',
  },
  {
    id: 'product-development',
    name: 'Custom AI product development',
    when: 'You have an AI product in mind and need it built.',
    problem: "The idea is clear, but the route is not: what to build first, what it will cost to run, and whether it works on real data.",
    solution:
      'Problem discovery, a proof of concept on your data, then an MVP with real users. The production architecture follows from what those two stages show.',
    value: 'An early answer on whether to continue, and a product designed with its running cost in view.',
    industries: 'Software companies, corporate product teams, funded start-ups',
    deliverables: ['Problem and user brief', 'Proof of concept with measured results', 'MVP', 'Production architecture and cost model', 'Launch and handover'],
    stack: 'Python, Azure AI Foundry, SQL, web and API services',
    engagement: 'AI product development',
    proof: ['Use case: Mock interviews, real feedback', '/case-studies/#interview-practice'],
    shape: 'loop',
  },
  {
    id: 'technical-advisory',
    name: 'Technical advisory',
    when: 'You want a second opinion before you sign.',
    problem: 'A vendor proposal, an acquisition or a rising cloud bill needs to be judged by someone independent of it.',
    solution:
      'An architecture review, AI feasibility assessment, technical due diligence or cost review, delivered as a short written opinion with the evidence behind it.',
    value: 'A decision you can defend, and fewer surprises after the contract starts.',
    industries: 'Investors, boards, and technology or finance leaders in any sector',
    deliverables: ['Written review with ranked findings', 'Feasibility or due-diligence report', 'Cost-reduction options', 'Implementation plan'],
    stack: 'Whatever you run today, with most depth in Microsoft Fabric and Azure',
    engagement: 'Technical advisory',
    proof: ['Eight designs in detail', '/case-studies/#designs'],
    shape: 'decision',
  },
];
