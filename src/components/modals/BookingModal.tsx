import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { sanitizeInput } from '../../lib/sanitize';

interface Props { isOpen: boolean; onClose: () => void; }
const field = 'mt-1 w-full rounded-lg border border-slate-700 bg-surface-200 px-3 py-2.5 text-white focus:border-accent-lavender';

export const BookingModal: React.FC<Props> = ({ isOpen, onClose }) => {
  const ref = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => {
    const d = ref.current;
    if (isOpen && d && !d.open) { setState('idle'); d.showModal(); }
    if (!isOpen && d?.open) d.close();
  }, [isOpen]);

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const get = (k: string) => sanitizeInput(String(f.get(k) ?? ''));
    setState('sending');
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const { error } = await supabase.from('contact_submissions').insert([{
      full_name: get('name'), email: get('email'), project_type: 'booking',
      message: `Call request. Preferred time: ${get('time')} (${zone})`,
    }]);
    setState(error ? 'error' : 'sent');
  };

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="booking-title"
      className="w-[calc(100%-2rem)] max-w-md rounded-2xl border border-slate-700 bg-surface-300 p-6 text-slate-100 backdrop:bg-[#060919]/90">
      <div className="mb-4 flex items-center justify-between">
        <h2 id="booking-title" className="text-lg font-bold">Request a 15-minute call</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="p-2"><X className="h-5 w-5" /></button>
      </div>
      {state === 'sent' ? (
        <p role="status">Your request has been received. We will confirm the time by email.</p>
      ) : (
        <form onSubmit={submit} className="space-y-4 text-sm">
          <label className="block">Full name<input name="name" required className={field} /></label>
          <label className="block">Email<input name="email" type="email" required className={field} /></label>
          <label className="block">Preferred date and time<input name="time" type="datetime-local" required className={field} /></label>
          {state === 'error' && <p role="alert" className="text-red-400">The request was not sent. Please try again.</p>}
          <button disabled={state === 'sending'} className="w-full rounded-lg bg-accent-purple py-3 font-bold text-white disabled:opacity-70">
            {state === 'sending' ? 'Sending…' : 'Send request'}
          </button>
        </form>
      )}
    </dialog>
  );
};
