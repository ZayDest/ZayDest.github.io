import { useEffect, useRef, useState } from 'react';
import { engagementTypes } from '../data/services.ts';
import { type Answers, compose, fields, mailLink } from '../lib/enquiry.ts';

type Props = { email: string; linkedin: string };

/** Writes the enquiry for the visitor to send themselves. Nothing is submitted, and the messages say so. */
export default function EnquiryForm({ email, linkedin }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [engagement, setEngagement] = useState<string>(engagementTypes[0]);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');

  // Links from the solutions page arrive as /contact/?type=Technical%20advisory
  useEffect(() => {
    const type = new URLSearchParams(location.search).get('type');
    if (type && (engagementTypes as readonly string[]).includes(type)) setEngagement(type);
  }, []);

  const read = () => {
    if (!form.current?.reportValidity()) return;
    const enquiry = compose(Object.fromEntries(new FormData(form.current)) as Answers);
    setText(`${enquiry.subject}\n\n${enquiry.body}`);
    return enquiry;
  };

  const open = () => {
    const enquiry = read();
    if (!enquiry) return;
    const link = mailLink(email, enquiry);
    if (link) {
      location.href = link;
      setStatus(`Your email app should open with the message filled in. It isn't sent until you press send there. If nothing opened, copy the text below and email it to ${email}.`);
    } else setStatus(`This is too long to pass to an email app safely. Copy the text below and email it to ${email}.`);
  };

  const copy = async () => {
    const enquiry = read();
    if (!enquiry) return;
    const next = email ? `Paste it into an email to ${email}.` : 'Paste it into a LinkedIn message to me.';
    try {
      await navigator.clipboard.writeText(`${enquiry.subject}\n\n${enquiry.body}`);
      setStatus(`Copied. ${next} Nothing has been sent yet.`);
    } catch {
      setStatus(`Your browser blocked copying. Select the text below and copy it yourself. ${next}`);
    }
  };

  const [step, action] = email ? ['send it from your own email', 'Open in my email app'] : ['send it to me on LinkedIn', 'Copy the message'];

  return (
    <div className="grid gap-x-16 gap-y-8 wide:grid-cols-[1fr_1.7fr]">
      <div>
        <h2 className="text-3xl">Two steps</h2>
        <ol className="mt-4 max-w-[40ch] list-decimal space-y-2 pl-5">
          <li>Fill this in. It writes the message for you.</li>
          <li>Check it, then {step}.</li>
        </ol>
        <p className="mt-4 max-w-[40ch]">
          Rather skip the form? {email && <><a className="link" href={`mailto:${email}`}>{email}</a> or </>}
          <a className="link" href={linkedin} rel="noopener me" target="_blank">Message me on LinkedIn</a>
        </p>
      </div>

      <form ref={form} className="grid gap-x-8 gap-y-6 sm:grid-cols-2" onSubmit={(event) => { event.preventDefault(); if (email) open(); else copy(); }}>
        {fields.map((field) => {
          const hint = 'hint' in field ? `${field.name}-hint` : undefined;
          const required = 'required' in field;
          const shared = { id: field.name, name: field.name, required, 'aria-describedby': hint, className: 'field mt-1.5' };
          return (
            <div key={field.name} className={'long' in field ? 'sm:col-span-2' : ''}>
              <label htmlFor={field.name} className="font-semibold">
                {field.label}
                {!required && !('options' in field) && <span className="font-normal text-soft"> (optional)</span>}
              </label>
              {'options' in field ? (
                <select {...shared} value={engagement} onChange={(event) => setEngagement(event.target.value)}>
                  {field.options.map((option) => <option key={option}>{option}</option>)}
                </select>
              ) : 'long' in field ? (
                <textarea {...shared} rows={5} />
              ) : (
                <input {...shared} type={'type' in field ? field.type : 'text'} autoComplete={'autoComplete' in field ? field.autoComplete : undefined} />
              )}
              {'hint' in field && <p id={hint} className="mt-1 text-base text-soft">{field.hint}</p>}
            </div>
          );
        })}

        <div className="sm:col-span-2">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <button type="submit" className="button">{action}</button>
            {email && <button type="button" onClick={copy} className="link min-h-12 cursor-pointer">Copy it instead</button>}
          </div>
          <p className="mt-3 text-base text-soft">This site can't send or store anything you type.</p>
          {/* The answer appears right under the button that was pressed. */}
          <p role="status" className="mt-4 max-w-[60ch] font-semibold">{status}</p>
          {text && (
            <>
              {!email && <a className="button mt-4" href={linkedin} rel="noopener me" target="_blank">Open my LinkedIn</a>}
              <label htmlFor="message" className="mt-6 block font-semibold">Your message</label>
              <textarea id="message" readOnly rows={11} value={text} onFocus={(event) => event.target.select()} className="field mt-1.5" />
            </>
          )}
        </div>
      </form>
    </div>
  );
}
