import React, { useState } from 'react';
import { CheckCircle2, Send } from 'lucide-react';
import { submitInquiry } from '../lib/cmsClient.ts';
import type { InquiryItem } from '../types/cms.ts';

interface InquiryFormProps {
  type?: InquiryItem['type'];
  productId?: string;
  productName?: string;
  serviceName?: string;
  submitLabel?: string;
  compact?: boolean;
  onSuccess?: () => void;
}

export function InquiryForm({
  type = 'general',
  productId,
  productName,
  serviceName,
  submitLabel = 'Submit Inquiry',
  compact = false,
  onSuccess,
}: InquiryFormProps) {
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(
    productName
      ? `Requesting quotation and official technical documentation for ${productName}.`
      : serviceName
        ? `Requesting consultation regarding ${serviceName}.`
        : ''
  );
  const [honeypot, setHoneypot] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError('Please complete your name, email address, and inquiry message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      await submitInquiry({
        type,
        productId,
        productName,
        serviceName,
        name: name.trim(),
        organization: organization.trim(),
        phone: phone.trim(),
        email: email.trim(),
        message: message.trim(),
        website_hp: honeypot,
      });
      setSubmitted(true);
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="bg-[#F2FBF6] border border-[#198754]/25 rounded-lg p-6">
        <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#146C43] shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-[#0B1F3A] text-base">Inquiry received</h4>
            <p className="text-sm text-slate-600 mt-1">
              Thank you for contacting our team. Your request has been recorded in the CMS inquiry inbox and a biomedical sales representative will follow up shortly.
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitted(false);
                setName('');
                setOrganization('');
                setPhone('');
                setEmail('');
                setMessage('');
              }}
              className="mt-4 text-sm font-medium text-[#0D5CB6] hover:text-[#094A94] underline underline-offset-4"
            >
              Send another inquiry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputClass =
    'w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0D5CB6] focus:outline-none';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Spam honeypot */}
      <input
        type="text"
        name="website_hp"
        value={honeypot}
        onChange={(e) => setHoneypot(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Full Name *</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Dr. / Eng. Full Name"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Hospital / Organization</label>
          <input
            type="text"
            value={organization}
            onChange={(e) => setOrganization(e.target.value)}
            placeholder="Institution or company name"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Phone / WhatsApp</label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 1XXX XXXXXX"
            className={inputClass}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1.5">Official Email *</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@hospital.org"
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1.5">Inquiry Details *</label>
        <textarea
          required
          rows={compact ? 3 : 4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Specify equipment model, quantity, tender schedule, or service location..."
          className={inputClass}
        />
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center justify-center gap-2 rounded-md bg-[#0D5CB6] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#094A94] disabled:opacity-60 transition-colors whitespace-nowrap"
      >
        <Send className="w-4 h-4" />
        {submitting ? 'Submitting...' : submitLabel}
      </button>
    </form>
  );
}
