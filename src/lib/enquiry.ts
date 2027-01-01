import { engagementTypes } from '../data/services.ts';

export const fields = [
  { name: 'requirements', label: 'Project requirements', hint: "What should change, and what have you tried so far?", long: true, required: true },
  { name: 'name', label: 'Name', autoComplete: 'name', required: true },
  { name: 'company', label: 'Company', autoComplete: 'organization' },
  { name: 'email', label: 'Business email', type: 'email', autoComplete: 'email' },
  { name: 'country', label: 'Country', autoComplete: 'country-name' },
  { name: 'industry', label: 'Industry' },
  { name: 'engagement', label: 'Type of engagement', options: engagementTypes },
  { name: 'budget', label: 'Estimated budget range', hint: 'Any currency. A rough range is fine.' },
  { name: 'timeline', label: 'Expected timeline', hint: 'For example, a decision in March and a start in May.' },
] as const satisfies readonly {
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  hint?: string;
  long?: boolean;
  options?: readonly string[];
}[];

export type Answers = Partial<Record<(typeof fields)[number]['name'], string>>;

/** The service is the one a visitor came from on the solutions page. */
export function compose(answers: Answers, service?: string) {
  const filled = fields.filter(({ name }) => answers[name]?.trim());
  return {
    subject: `${service || answers.engagement || 'Project'} enquiry from ${answers.company?.trim() || answers.name?.trim()}`,
    body: filled.map(({ name, label }) => `${label}: ${answers[name]!.trim()}`).join('\n'),
  };
}

/** Returns a mailto link, or null when it is long enough that some mail apps would cut it off without saying so. */
export function mailLink(to: string, { subject, body }: ReturnType<typeof compose>) {
  const link = `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.replaceAll('\n', '\r\n'))}`;
  return link.length <= 1900 ? link : null;
}
