// Every page reads your name, title and links from here.
export const profile = {
  name: 'Abdul Zaid',
  title: 'Lead Data Scientist',
  focus: ['Enterprise AI', 'Agentic AI', 'Generative AI', 'Data Platforms', 'Applied Machine Learning'],
  intro: 'I build AI that survives real data: messy tables, tight budgets, and people who ask where the number came from.',
  github: 'https://github.com/ZayDest',
  linkedin: 'https://www.linkedin.com/in/abdul-zaid-0b39a3160/',
  // Public contact address. While this is empty the enquiry form offers "copy" and LinkedIn only.
  email: '',
};

// Contact is the button beside these links.
export const nav = [
  ['About', '/about/'],
  ['Expertise', '/expertise/'],
  ['Solutions', '/solutions/'],
  ['Case studies', '/case-studies/'],
  ['Quantum AI', '/quantum-ai/'],
  ['Insights', '/insights/'],
  ['AI Lab', '/lab/'],
  ['Journey', '/journey/'],
] as const;
