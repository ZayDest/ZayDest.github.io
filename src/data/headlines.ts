/*
  Every line of a big headline fills the same width, because each line has its own letter width.
  The numbers are measured. If you change the words, measure again with the snippet in README.md,
  or remove the classes: the headline still works, its lines just stop lining up.
*/
export const headlines = {
  name: { em: '[--em:5.15]', lines: [['Abdul Zaid', '[font-stretch:112%]']] },
  hero: {
    em: '[--em:9.91]',
    lines: [
      ['Engineering Intelligence.', '[font-stretch:96.2%]'],
      ['Architecting Data.', '[font-stretch:125%]'],
      ['Delivering Business Value.', '[font-stretch:91.8%]'],
    ],
  },
  network: { em: '[--em:5.99]', lines: [['AI that knows', '[font-stretch:101.8%]'], ['when to stop', '[font-stretch:106.5%]']] },
  layers: { em: '[--em:6.87]', lines: [['Bad tables make', '[font-stretch:98.2%]'], ['confident liars', '[font-stretch:111%]']] },
  decision: { em: '[--em:6.98]', lines: [['Nobody ever', '[font-stretch:125%]'], ['banked a dashboard', '[font-stretch:83.7%]']] },
  trace: { em: '[--em:6.71]', lines: [['Ask a question.', '[font-stretch:103.5%]'], ['Watch it travel.', '[font-stretch:104.8%]']] },
  quantum: { em: '[--em:6.42]', lines: [['Quantum AI gets', '[font-stretch:92.3%]'], ['no free pass', '[font-stretch:120.2%]']] },
  about: { em: '[--em:7.48]', lines: [['What will you do', '[font-stretch:106.7%]'], ['with the answer?', '[font-stretch:101.8%]']] },
  expertise: { em: '[--em:7.85]', lines: [['What I do, and what', '[font-stretch:94.7%]'], ['I’m still learning', '[font-stretch:116.5%]']] },
  solutions: { em: '[--em:6.81]', lines: [['Take one of these', '[font-stretch:93%]'], ['off your desk', '[font-stretch:119.2%]']] },
  cases: { em: '[--em:7.36]', lines: [['Eight problems,', '[font-stretch:109.2%]'], ['drawn end to end', '[font-stretch:99.5%]']] },
  insights: { em: '[--em:5.1]', lines: [['Opinions,', '[font-stretch:125%]'], ['with footnotes', '[font-stretch:83%]']] },
  lab: { em: '[--em:6.64]', lines: [['I break things', '[font-stretch:113.3%]'], ['here on purpose', '[font-stretch:96.7%]']] },
  journey: { em: '[--em:3.15]', lines: [['The route', '[font-stretch:79.8%]'], ['so far', '[font-stretch:125%]']] },
  contact: { em: '[--em:5.85]', lines: [['Bring me the', '[font-stretch:106.5%]'], ['awkward one', '[font-stretch:101.8%]']] },
  missing: { em: '[--em:5.06]', lines: [['Nothing here', '[font-stretch:92.5%]'], ['but space', '[font-stretch:118.3%]']] },
} as const;
