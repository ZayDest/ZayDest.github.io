import { useEffect, useRef, useState } from 'react';
import { engagementTypes } from '../data/services.ts';
import { type Answers, compose, fields, mailLink } from '../lib/enquiry.ts';

type Props = { email: string; linkedin: string; services: string[] };

/** Writes the enquiry for the visitor to send themselves. Nothing is submitted, and the messages say so. */
export default function EnquiryForm({ email, linkedin, services }: Props) {
  const form = useRef<HTMLFormElement>(null);
  const [engagement, setEngagement] = useState('');
  const [service, setService] = useState('');
  const [text, setText] = useState('');
  const [status, setStatus] = useState('');
  const answer = useRef<HTMLParagraphElement>(null);
  // Enter in one of the first fields submits as well, and then the answer can be far below the window.
  useEffect(() => { if (status) answer.current?.scrollIntoView({ block: 'nearest' }); }, [status]);

  // Links from the solutions page arrive as /contact/?type=Project%20implementation&about=Computer%20vision
  useEffect(() => {
    const asked = new URLSearchParams(location.search), type = asked.get('type'), about = asked.get('about');
    if (type && (engagementTypes as readonly string[]).includes(type)) setEngagement(type);
    if (about && services.includes(about)) setService(about);
  }, []);

  const read = () => {
    if (!form.current?.reportValidity()) return;
    const enquiry = compose(Object.fromEntries(new FormData(form.current)) as Answers, service);
    setText(`${enquiry.subject}\n\n${enquiry.body}`);
    return enquiry;
  };

  const open = () => {
    const enquiry = read();
    if (!enquiry) return;
    const link = mailLink(email, enquiry);
    if (link) {
      location.href = link;
      setStatus(`Your email app should open with the message filled in. It is not sent until you press send there. If nothing opened, copy the text below and email it to ${email}.`);
    } else setStatus(`This is too long to pass to an email app safely. Copy the text below and email it to ${email}.`);
  };

  const copy = async () => {
    const enquiry = read();
    if (!enquiry) return;
    const how = email ? `Paste it into an email to ${email}.` : "Paste it into a LinkedIn message to me. If we are not connected yet, send a request first.";
    try {
      await navigator.clipboard.writeText(`${enquiry.subject}\n\n${enquiry.body}`);
      setStatus(`Copied. Nothing has been sent yet. ${how}`);
    } catch {
      setStatus(`Your browser blocked copying. Select the text below and copy it yourself. ${how}`);
    }
  };

  // Without an email address, the way to LinkedIn is the main action once there is something to paste.
  const next = !email && text;

  const row = (field: (typeof fields)[number]) => {
    const hint = 'hint' in field ? `${field.name}-hint` : undefined;
    const required = 'required' in field;
    const shared = { id: field.name, name: field.name, required, 'aria-describedby': hint, className: 'field mt-1.5' };
    return (
      <div key={field.name} className={'options' in field ? 'sm:col-span-2' : ''}>
        <label htmlFor={field.name} className="text-[0.9375rem] font-medium">{field.label}</label>
        {'options' in field ? (
          <select {...shared} value={engagement} onChange={(event) => setEngagement(event.target.value)}>
            <option value="">Not sure yet</option>
            {field.options.map((option) => <option key={option}>{option}</option>)}
          </select>
        ) : 'long' in field ? (
          <textarea {...shared} rows={5} />
        ) : (
          <input {...shared} type={'type' in field ? field.type : 'text'} autoComplete={'autoComplete' in field ? field.autoComplete : undefined} />
        )}
        {'hint' in field && <p id={hint} className="mt-1.5 text-sm text-faint">{field.hint}</p>}
      </div>
    );
  };

  return (
    <form ref={form} className="panel overflow-hidden" onSubmit={(event) => { event.preventDefault(); if (email) open(); else copy(); }}>
      <div className="grid gap-5 p-5 sm:p-8">
        <p className="leading-normal font-medium">{service && <>About <strong className="font-semibold">{service}</strong>. </>}Only the first two fields are needed.</p>
        {fields.slice(0, 2).map(row)}
      </div>
      <div className="grid gap-x-6 gap-y-5 border-t border-line bg-bg p-5 sm:grid-cols-2 sm:p-8">
        <p className="leading-normal text-muted sm:col-span-2">The rest helps me prepare.</p>
        {fields.slice(2).map(row)}
      </div>

      <div className="border-t border-line p-5 sm:p-8">
        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" className={`btn ${next ? 'btn-quiet' : 'btn-main'}`}>{email ? 'Open in my email app' : next ? 'Copy again' : 'Copy the message'}</button>
          {email && <button type="button" onClick={copy} className="btn btn-quiet">Copy it instead</button>}
        </div>
        {/* The answer appears right under the button that was pressed. */}
        <p ref={answer} role="status" className="mt-4 max-w-[60ch] scroll-mb-24 font-medium empty:mt-0">{status}</p>
        {text && (
          <>
            {next && <a className="btn btn-main mt-4" href={linkedin} rel="noopener me" target="_blank">Open my LinkedIn</a>}
            <label htmlFor="message" className="mt-6 block text-[0.9375rem] font-medium">Your message</label>
            <textarea id="message" readOnly rows={11} value={text} onFocus={(event) => event.target.select()} className="field mt-1.5" />
          </>
        )}
      </div>
    </form>
  );
}
