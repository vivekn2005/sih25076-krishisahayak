import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Loader2, LogOut, Search } from 'lucide-react';
import type { EscalationTicket, OfficerProfile } from '../types';
import { OFFICER_ADVISORY_PRESETS } from '../data/demoPresets';
import { apiFetch, HtmlApiResponseError } from '../utils/api';
import { getCachedEscalations, saveCachedEscalations } from '../utils/localFallback';
import { OfficerLoginStep } from './OfficerLoginStep';

interface OfficerEscalationViewProps {
  refreshSignal: number;
  activeOfficer: OfficerProfile | null;
  onOfficerLogin: (officer: OfficerProfile) => void;
  onOfficerLogout: () => void;
}

export const OfficerEscalationView: React.FC<OfficerEscalationViewProps> = ({
  refreshSignal,
  activeOfficer,
  onOfficerLogin,
  onOfficerLogout,
}) => {
  const [tickets, setTickets] = useState<EscalationTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Resolved'>('All');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const [officerNote, setOfficerNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadTickets = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<{ tickets: EscalationTicket[] }>('/api/escalations');
      const list = data.tickets || [];
      setTickets(list);
      saveCachedEscalations(list);
      if (!selectedId && list.length > 0) {
        setSelectedId(list[0].id);
      }
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const cached = getCachedEscalations();
        setTickets(cached);
        if (!selectedId && cached.length > 0) {
          setSelectedId(cached[0].id);
        }
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load escalated tickets.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeOfficer) {
      loadTickets();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshSignal, activeOfficer?.id]);

  if (!activeOfficer) {
    return <OfficerLoginStep onSuccess={onOfficerLogin} />;
  }

  const officerDisplayName = `${activeOfficer.name} (${activeOfficer.kvkCenter})`;

  const filteredTickets = tickets.filter((t) => {
    if (filter !== 'All' && t.status !== filter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        t.id.toLowerCase().includes(q) ||
        t.farmerName.toLowerCase().includes(q) ||
        t.district.toLowerCase().includes(q) ||
        t.crop.toLowerCase().includes(q) ||
        t.detectedIssue.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const selectedTicket = tickets.find((t) => t.id === selectedId) || filteredTickets[0] || null;

  const handleResolveSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !officerNote.trim()) return;
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const data = await apiFetch<{ ticket: EscalationTicket }>(`/api/escalations/${selectedTicket.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          officerNote: officerNote.trim(),
          officerName: officerDisplayName,
        }),
      });
      const updatedList = tickets.map((t) => (t.id === selectedTicket.id ? data.ticket : t));
      setTickets(updatedList);
      saveCachedEscalations(updatedList);
      setOfficerNote('');
    } catch (err) {
      if (err instanceof HtmlApiResponseError || err instanceof TypeError) {
        const resolvedTicket: EscalationTicket = {
          ...selectedTicket,
          status: 'Resolved',
          officerNote: officerNote.trim(),
          officerName: officerDisplayName,
          resolvedAt: new Date().toISOString(),
        };
        const updatedList = tickets.map((t) => (t.id === selectedTicket.id ? resolvedTicket : t));
        setTickets(updatedList);
        saveCachedEscalations(updatedList);
        setOfficerNote('');
        return;
      }
      setErrorMsg(err instanceof Error ? err.message : 'Unable to resolve ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  const pendingCount = tickets.filter((t) => t.status === 'Pending').length;
  const resolvedCount = tickets.filter((t) => t.status === 'Resolved').length;

  return (
    <div className="space-y-6">
      {/* Signed-in Officer Bar & Metrics */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-6 text-sm">
          <div>
            <span className="text-slate-500 text-xs block">Signed-in Officer</span>
            <span className="font-semibold text-slate-900">
              {activeOfficer.name} · {activeOfficer.kvkCenter}
            </span>
          </div>
          <div className="h-7 w-px bg-slate-200 hidden sm:block" />
          <div>
            <span className="text-slate-500 text-xs block">Pending</span>
            <span className="font-semibold text-amber-700 tabular-nums">{pendingCount} open</span>
          </div>
          <div className="h-7 w-px bg-slate-200 hidden sm:block" />
          <div>
            <span className="text-slate-500 text-xs block">Verified</span>
            <span className="font-semibold text-emerald-700 tabular-nums">{resolvedCount} resolved</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search district or crop..."
              className="pl-8 pr-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white text-slate-900 focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Pending', 'Resolved'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onOfficerLogout}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Table + Officer Resolution Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              Loading Madhya Pradesh Krishi Helpdesk queue...
            </div>
          ) : filteredTickets.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              No escalated queries match the current filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                    <th className="py-2.5 px-4">Ticket</th>
                    <th className="py-2.5 px-4">Farmer & District</th>
                    <th className="py-2.5 px-4">Crop & Issue</th>
                    <th className="py-2.5 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredTickets.map((ticket) => {
                    const isSelected = selectedTicket?.id === ticket.id;
                    return (
                      <tr
                        key={ticket.id}
                        onClick={() => {
                          setSelectedId(ticket.id);
                          setErrorMsg(null);
                        }}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-emerald-50/50' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono text-slate-700 tabular-nums">{ticket.id}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{ticket.farmerName}</div>
                          <div className="text-slate-500">{ticket.district}</div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{ticket.crop}</div>
                          <div className="text-slate-500 truncate max-w-[200px]">{ticket.detectedIssue}</div>
                        </td>
                        <td className="py-3 px-4">
                          {ticket.status === 'Resolved' ? (
                            <span className="inline-flex items-center gap-1 text-emerald-700 font-medium whitespace-nowrap">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Resolved
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-amber-700 font-medium whitespace-nowrap">
                              <Clock className="w-3.5 h-3.5" />
                              Pending
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Selected Ticket Inspection & Resolution */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          {selectedTicket ? (
            <div className="space-y-4">
              <div className="pb-4 border-b border-slate-200">
                <div className="text-xs text-slate-500 tabular-nums mb-1">
                  <span className="font-mono text-slate-700">{selectedTicket.id}</span> · {selectedTicket.district} ·{' '}
                  {selectedTicket.crop}
                </div>
                <h3 className="text-base font-semibold text-slate-900">{selectedTicket.detectedIssue}</h3>
                <div className="text-xs text-slate-500 mt-1">
                  Farmer: <span className="text-slate-800 font-medium">{selectedTicket.farmerName}</span> · Severity:{' '}
                  <span className="text-slate-800 font-medium">{selectedTicket.severity}</span>
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Farmer Query</div>
                <p className="text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  {selectedTicket.query}
                </p>
              </div>

              <div>
                <div className="text-xs font-semibold text-slate-500 mb-1">Preliminary Summary</div>
                <p className="text-xs text-slate-700 leading-relaxed">{selectedTicket.aiSummary}</p>
              </div>

              {selectedTicket.status === 'Resolved' && selectedTicket.officerNote ? (
                <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-semibold text-emerald-900">
                    <span>Verified Official Advisory</span>
                    <span className="tabular-nums font-normal text-emerald-700">
                      {selectedTicket.resolvedAt
                        ? new Date(selectedTicket.resolvedAt).toLocaleDateString()
                        : ''}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-900 leading-relaxed">{selectedTicket.officerNote}</p>
                  <div className="text-xs text-emerald-800 pt-1">Signed: {selectedTicket.officerName}</div>
                </div>
              ) : (
                <form onSubmit={handleResolveSubmit} className="space-y-3 pt-2 border-t border-slate-200">
                  <div>
                    <label htmlFor="officer-note" className="block text-xs font-medium text-slate-700 mb-1">
                      Official Krishi Officer Recommendation (as {activeOfficer.name})
                    </label>
                    <textarea
                      id="officer-note"
                      rows={3}
                      required
                      value={officerNote}
                      onChange={(e) => setOfficerNote(e.target.value)}
                      placeholder="Write dosage, inspection advice, or select a sample advisory below..."
                      className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-emerald-700"
                    />
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {OFFICER_ADVISORY_PRESETS.map((preset, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setOfficerNote(preset)}
                          className="px-2 py-0.5 text-[11px] bg-slate-50 hover:bg-emerald-50 border border-slate-200 rounded text-slate-600 hover:text-emerald-800 transition-colors whitespace-nowrap"
                        >
                          Sample Rx {idx + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                  {errorMsg && <p className="text-xs text-red-600">{errorMsg}</p>}
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-2 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium rounded-lg transition-colors disabled:opacity-60 whitespace-nowrap"
                  >
                    {submitting ? 'Saving Resolution...' : 'Submit Official Advisory & Resolve'}
                  </button>
                </form>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-500">
              Select a ticket from the escalation table to inspect and respond.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
