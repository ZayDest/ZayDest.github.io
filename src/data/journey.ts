// Only confirmed facts belong here. Roles and dates come from your public GitHub profile, the rest from your résumé.
export const journey: { from: string; to?: string; title: string; text?: string; link?: [string, string] }[] = [
  {
    from: 'November 2025',
    to: 'now',
    title: 'Lead Data Scientist',
    text: 'Enterprise data platforms, analytics and applied AI, from architecture through to daily use.',
  },
  { from: 'March 2023', to: 'October 2025', title: 'Data Scientist' },
  {
    from: 'December 2022',
    title: 'Machine learning projects published on GitHub',
    text: 'Feature selection on gene-expression data, image classification with a pretrained network, and a generative model for handwritten digits.',
    link: ['Read them in the AI Lab', '/lab/'],
  },
  { from: 'August 2021', to: 'February 2022', title: 'Data Science Intern' },
];

export const mentoring = {
  text: 'As a senior mentor in data science, I have taught students alongside my project work and led the mentors who support them.',
  facts: [
    ['More than 20 seminars', 'Talks on data science at colleges and universities.'],
    ['A team of mentors', 'I led the mentors who guide students through data science concepts.'],
    ['One to one', 'Individual mentoring, so that students get more from their courses.'],
  ],
  subjects: [
    'Python', 'Machine learning', 'Inferential statistics', 'Computer vision', 'Natural language processing',
    'Generative AI', 'Predictive analytics', 'Forecasting', 'Tableau', 'Power BI',
  ],
};

export const education: { degree: string; at: string; link?: [string, string] }[] = [
  { degree: "Master’s degree in Data Science", at: 'Christ University, Bengaluru' },
  { degree: 'BSc (Hons) in Physics', at: 'Jamia Millia Islamia, New Delhi', link: ['My interest in quantum AI', '/quantum-ai/'] },
];

/** The name as it appears on the certificate, and who issued it. */
export const certifications: [name: string, issuer?: string][] = [
  ['AWS Certified Machine Learning Specialist', 'Amazon Web Services'],
  ['IBM Certified Artificial Intelligence Professional', 'IBM'],
  ['Advanced Certification in Data Science'],
  ['MBA (Marketing and Business Strategy)'],
  ['Tableau Certification Training Course'],
  ['Python for Data Science', 'IBM'],
  ['R for Data Science', 'IBM'],
];
