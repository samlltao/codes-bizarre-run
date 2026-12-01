'use client';

import { reportSiteEvent } from '../../lib/site-events';
import { useState, type FormEvent } from 'react';
import type { UiStrings } from '@/lib/ui-strings';

export function ContactForm({ ui }: { ui: UiStrings }) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === 'sending') return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get('email') ?? '').trim();
    const message = String(fields.get('message') ?? '').trim();
    setStatus('sending');
    try {
      const response = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, ...(email ? { email } : {}) }),
      });
      const result = await response.json();
      if (!response.ok || result.ok !== true) throw new Error();
      form.reset();
      setStatus('sent');
      reportSiteEvent('correction_submit', { action_type: 'correction_form' });
    } catch {
      setStatus('failed');
    }
  }

  return <form className="contact-form" action="/api/_site/contact" method="post" data-shipsite-contact onSubmit={submit}>
    <label htmlFor="contact-email">{ui.contactEmail}</label>
    <input id="contact-email" name="email" type="email" autoComplete="email" maxLength={254} />
    <label htmlFor="contact-message">{ui.contactMessage}</label>
    <textarea id="contact-message" name="message" rows={5} maxLength={4000} required />
    <button className="primary-button" type="submit" disabled={status === 'sending'}>{status === 'sending' ? ui.contactSending : ui.contactSend}</button>
    <p data-shipsite-status role="status" aria-live="polite">{status === 'sent' ? ui.contactSent : status === 'failed' ? ui.contactFailed : ''}</p>
  </form>;
}
