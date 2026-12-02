import React, { useState } from 'react';
import { CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import type { OfficerProfile } from '../types';
import { SEED_OFFICERS } from '../data/demoPresets';
import { apiFetch, HtmlApiResponseError } from '../utils/api';
import { findOfficerLocally } from '../utils/localFallback';
import { KrishiLogo } from './KrishiLogo';

interface OfficerLoginStepProps {
  onSuccess: (officer: OfficerProfile) => void;
}

export const OfficerLoginStep: React.FC<OfficerLoginStepProps> = ({ onSuccess }) => {
  const [identifier, setIdentifier] = useState('');
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setErrorMsg('Enter your Officer ID (e.g., KVK-01) or Name.');
      return;
    }
    if (!pin.trim()) {
      setErrorMsg('Enter your Officer Access PIN (Demo PIN: 2026).');
      return;
    }
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const data = await apiFetch<{ officer: OfficerProfile }>('/api/officers/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: identifier.trim(), pin: pin.trim() }),
      });
      onSuccess(data.officer);
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const localOfficer = findOfficerLocally(identifier, pin);
        if (localOfficer) {
          onSuccess(localOfficer);
          return;
        }
        setErrorMsg('Invalid Officer ID or PIN. Try KVK-01 with PIN 2026.');
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto py-4 sm:py-6">
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <KrishiLogo size={36} className="shrink-0" />
            <div>
              <h1 className="text-lg font-semibold text-slate-900">Krishi Officer Login</h1>
              <p className="text-xs text-slate-500">
                Dedicated portal for Krishi Vigyan Kendra (KVK) officers to review & resolve escalated cases.
              </p>
            </div>
          </div>
          <span className="text-xs font-mono text-slate-500 whitespace-nowrap shrink-0">
            Demo PIN: 2026
          </span>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="officer-id" className="block text-xs font-medium text-slate-700 mb-1.5">
                Officer ID or Name
              </label>
              <input
                id="officer-id"
                type="text"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="e.g., KVK-01 or Dr. R. K. Verma"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
              />
            </div>

            <div>
              <label htmlFor="officer-pin" className="block text-xs font-medium text-slate-700 mb-1.5">
                Access PIN
              </label>
              <input
                id="officer-pin"
                type="password"
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder="2026"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
              />
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Verifying Officer...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                Sign In to Krishi Officer Desk
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="text-xs font-medium text-slate-500">
            Quick Demo Login — 5 Registered KVK Officers (Madhya Pradesh)
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {SEED_OFFICERS.map((officer) => {
              const { pin: _pin, ...publicOfficer } = officer;
              return (
                <button
                  key={officer.id}
                  type="button"
                  onClick={() => onSuccess(publicOfficer)}
                  className="p-3 text-left border border-slate-200 rounded-lg hover:border-slate-900 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 truncate">{officer.name}</span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  </div>
                  <div className="text-[11px] text-slate-500 font-mono tabular-nums mt-0.5">
                    {officer.id} · {officer.kvkCenter}
                  </div>
                  <div className="text-[11px] text-slate-600 truncate mt-0.5">
                    {officer.specialization}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
