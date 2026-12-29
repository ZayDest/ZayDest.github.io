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

  return (
    <div className="grid gap-x-16 gap-y-10 wide:grid-cols-[1.5fr_1fr]">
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
                <textarea {...shared} rows={6} />
              ) : (
                <input {...shared} type={'type' in field ? field.type : 'text'} autoComplete={'autoComplete' in field ? field.autoComplete : undefined} />
              )}
              {'hint' in field && <p id={hint} className="mt-1 text-base text-soft">{field.hint}</p>}
            </div>
          );
        })}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 sm:col-span-2">
          {email && <button type="submit" className="button">Open in my email app</button>}
          <button type={email ? 'button' : 'submit'} onClick={email ? copy : undefined} className={email ? 'link min-h-12 cursor-pointer' : 'button'}>Copy the enquiry</button>
        </div>
      </form>

      <div>
        <h2 className="text-3xl">How this works</h2>
        <p className="mt-3 max-w-[44ch]">
          The form writes your message, and you send it yourself{email ? ' from your own email account' : ''}. Nothing you type here is stored or sent by this site.
        </p>
        <p className="mt-3 max-w-[44ch]">
          Prefer to skip the form? {email && <><a className="link" href={`mailto:${email}`}>{email}</a> or </>}
          <a className="link" href={linkedin} rel="noopener me" target="_blank">message me on LinkedIn</a>.
        </p>
        <p role="status" className="mt-8 max-w-[44ch] font-semibold">{status}</p>
        {text && (
          <>
            <label htmlFor="message" className="mt-5 block font-semibold">Your message</label>
            <textarea id="message" readOnly rows={12} value={text} onFocus={(event) => event.target.select()} className="field mt-1.5" />
          </>
        )}
      </div>
    </div>
  );
}
