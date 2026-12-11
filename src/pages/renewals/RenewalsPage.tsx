import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  FileCheck2,
  Phone,
  MessageSquare,
  Search,
  AlertTriangle,
  Clock,
  CheckCircle2,
  HelpCircle,
  Calendar,
  History,
  Edit3,
  Check,
  ShieldAlert,
} from 'lucide-react';
import { db } from '../../lib/storage';
import { formatDate, getTodayIST, formatDateIST, getTelUrl, getWhatsAppUrl } from '../../lib/formatters';
import { useAuth } from '../../context/AuthContext';
import { Modal } from '../../components/common/Modal';
import { Badge } from '../../components/common/Badge';
import type { RenewalCase, RenewalFollowUpStatus } from '../../types';

export const RenewalsPage: React.FC = () => {
  const { role, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightCaseId = searchParams.get('caseId');

  const [refreshKey, setRefreshKey] = useState(0);
  const [activeFilter, setActiveFilter] = useState<'all' | 'due' | 'unknown' | 'completed'>('all');
  const [searchTerm, setSearchTerm] = useState('');

  // Edit Case Modal
  const [editingCase, setEditingCase] = useState<RenewalCase | null>(null);
  const [editLicenceNo, setEditLicenceNo] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editExpiryUnknown, setEditExpiryUnknown] = useState(false);
  const [editStatus, setEditStatus] = useState<RenewalFollowUpStatus>('pending');
  const [editReminderDays, setEditReminderDays] = useState(30);
  const [editNotes, setEditNotes] = useState('');

  // Complete Renewal Modal (Admin Only)
  const [completingCase, setCompletingCase] = useState<RenewalCase | null>(null);
  const [completionDate, setCompletionDate] = useState(getTodayIST());
  const [newExpiryDate, setNewExpiryDate] = useState('');
  const [completeLicenceNo, setCompleteLicenceNo] = useState('');
  const [completeNotes, setCompleteNotes] = useState('');
  const [completeError, setCompleteError] = useState('');

  // History Modal
  const [historyCase, setHistoryCase] = useState<RenewalCase | null>(null);

  // New Renewal Entry Modal (node 28:36249)
  const [isNewEntryOpen, setIsNewEntryOpen] = useState(false);
  const [newEntryForm, setNewEntryForm] = useState({
    full_name: '',
    phone: '',
    source: 'phone' as 'phone' | 'whatsapp' | 'other',
    licence_expiry_date: '',
    expiry_unknown: false,
    follow_up_date: getTodayIST(),
    notes: '',
  });
  const [newEntryError, setNewEntryError] = useState('');
  const [duplicateCaseFound, setDuplicateCaseFound] = useState<RenewalCase | null>(null);

  useEffect(() => {
    const handleSync = () => setRefreshKey((k) => k + 1);
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
    };
  }, []);

  const todayStr = getTodayIST();
  const cases = useMemo(() => db.getRenewalCases(), [refreshKey]);
  const dueCases = useMemo(() => db.getDueRenewalCases(todayStr), [refreshKey, todayStr]);
  const unknownCases = useMemo(() => db.getUnknownExpiryRenewalCases(), [refreshKey]);

  const dueIds = useMemo(() => new Set(dueCases.map((c) => c.id)), [dueCases]);

  const enrichedCases = useMemo(() => {
    const todayMs = new Date(`${todayStr}T00:00:00Z`).getTime();
    return cases.map((c) => {
      let daysRemaining: number | null = null;
      if (!c.expiry_unknown && c.licence_expiry_date) {
        const expMs = new Date(`${c.licence_expiry_date}T00:00:00Z`).getTime();
        daysRemaining = Math.round((expMs - todayMs) / 86400000);
      }
      return {
        ...c,
        daysRemaining,
        isDue: dueIds.has(c.id),
        isOverdue: daysRemaining !== null && daysRemaining < 0,
      };
    });
  }, [cases, dueIds, todayStr]);

  const filteredCases = useMemo(() => {
    return enrichedCases.filter((c) => {
      if (activeFilter === 'due' && !c.isDue) return false;
      if (activeFilter === 'unknown' && !(c.expiry_unknown || !c.licence_expiry_date)) return false;
      if (activeFilter === 'completed' && c.follow_up_status !== 'completed') return false;

      const q = searchTerm.toLowerCase().trim();
      if (!q) return true;
      return (
        c.full_name.toLowerCase().includes(q) ||
        c.phone.includes(q) ||
        (c.licence_number && c.licence_number.toLowerCase().includes(q)) ||
        (c.notes && c.notes.toLowerCase().includes(q))
      );
    });
  }, [enrichedCases, activeFilter, searchTerm]);

  const openEditModal = (rc: RenewalCase) => {
    setEditingCase(rc);
    setEditLicenceNo(rc.licence_number || '');
    setEditExpiryDate(rc.licence_expiry_date || '');
    setEditExpiryUnknown(Boolean(rc.expiry_unknown || !rc.licence_expiry_date));
    setEditStatus(rc.follow_up_status);
    setEditReminderDays(rc.reminder_days_before || 30);
    setEditNotes(rc.notes || '');
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCase) return;
    db.updateRenewalCase(
      editingCase.id,
      {
        licence_number: editLicenceNo.trim(),
        licence_expiry_date: editExpiryUnknown ? null : (editExpiryDate || null),
        expiry_unknown: editExpiryUnknown || !editExpiryDate,
        follow_up_status: editStatus,
        reminder_days_before: Number(editReminderDays) || 30,
        notes: editNotes.trim(),
      },
      role
    );
    setEditingCase(null);
    setRefreshKey((k) => k + 1);
  };

  const openCompleteModal = (rc: RenewalCase) => {
    setCompletingCase(rc);
    setCompletionDate(todayStr);
    // Default new expiry date suggestion (e.g. 5 years from today if empty)
    const suggested = new Date();
    suggested.setFullYear(suggested.getFullYear() + 5);
    setNewExpiryDate(formatDateIST(suggested));
    setCompleteLicenceNo(rc.licence_number || '');
    setCompleteNotes(rc.notes || '');
    setCompleteError('');
  };

  const handleCompleteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingCase) return;
    setCompleteError('');
    try {
      db.completeRenewalCase(
        completingCase.id,
        {
          completionDate,
          newExpiryDate,
          licenceNumber: completeLicenceNo.trim() || undefined,
          notes: completeNotes.trim() || undefined,
        },
        role
      );
      setCompletingCase(null);
      setRefreshKey((k) => k + 1);
    } catch (err: any) {
      setCompleteError(err?.message || 'Unable to complete renewal');
    }
  };

  const handleQuickStatusChange = (id: string, status: RenewalFollowUpStatus) => {
    db.updateRenewalCase(id, { follow_up_status: status }, role);
    setRefreshKey((k) => k + 1);
  };

  const handleSaveNewRenewalEntry = (e: React.FormEvent) => {
    e.preventDefault();
    setNewEntryError('');
    setDuplicateCaseFound(null);

    if (!newEntryForm.full_name.trim() || !newEntryForm.phone.trim()) {
      setNewEntryError('Full name and mobile number are required.');
      return;
    }

    const res = db.createDirectRenewalCase(
      {
        full_name: newEntryForm.full_name,
        phone: newEntryForm.phone,
        source: newEntryForm.source === 'other' ? 'walk_in' : newEntryForm.source,
        licence_expiry_date: newEntryForm.expiry_unknown ? null : newEntryForm.licence_expiry_date || null,
        expiry_unknown: newEntryForm.expiry_unknown || !newEntryForm.licence_expiry_date,
        follow_up_date: newEntryForm.follow_up_date,
        notes: newEntryForm.notes,
      },
      role
    );

    if (res.isExistingDuplicate) {
      setDuplicateCaseFound(res.renewalCase);
      setNewEntryError(
        `An open renewal case already exists for ${res.renewalCase.full_name} (${res.renewalCase.phone}).`
      );
      return;
    }

    setIsNewEntryOpen(false);
    setNewEntryForm({
      full_name: '',
      phone: '',
      source: 'phone',
      licence_expiry_date: '',
      expiry_unknown: false,
      follow_up_date: getTodayIST(),
      notes: '',
    });
    setRefreshKey((k) => k + 1);
  };

  const getFollowUpBadge = (status: RenewalFollowUpStatus) => {
    switch (status) {
      case 'pending':
        return <Badge variant="yellow" size="sm">Pending</Badge>;
      case 'contacted':
        return <Badge variant="blue" size="sm">Contacted</Badge>;
      case 'documents_collected':
        return <Badge variant="purple" size="sm">Docs Collected</Badge>;
      case 'submitted':
        return <Badge variant="teal" size="sm">RTO Submitted</Badge>;
      case 'completed':
        return <Badge variant="green" size="sm">Renewed</Badge>;
      default:
        return <Badge variant="grey" size="sm">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <FileCheck2 className="w-7 h-7 text-teal-600 dark:text-teal-400" />
            <span>Licence Renewal Cases</span>
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Track driving licence renewals, 30-day expiry reminders, unknown-expiry follow-ups, and multi-cycle renewal history
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setNewEntryError('');
            setDuplicateCaseFound(null);
            setIsNewEntryOpen(true);
          }}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#042d65] hover:bg-[#032350] text-white rounded-[10px] text-xs font-semibold transition cursor-pointer self-start sm:self-auto"
        >
          <span>+ New Renewal Entry</span>
        </button>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          onClick={() => setActiveFilter('all')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs cursor-pointer hover:border-teal-500 transition"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Cases</span>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">{cases.length}</div>
          <span className="text-[11px] text-slate-500">Linked renewal leads</span>
        </div>

        <div
          onClick={() => setActiveFilter('due')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-rose-200 dark:border-rose-900/60 shadow-xs cursor-pointer hover:border-rose-500 transition"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Due &amp; Overdue (≤30d)
          </span>
          <div className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">{dueCases.length}</div>
          <span className="text-[11px] text-slate-500">Within 30-day reminder window</span>
        </div>

        <div
          onClick={() => setActiveFilter('unknown')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 shadow-xs cursor-pointer hover:border-amber-500 transition"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Unknown Expiry
          </span>
          <div className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{unknownCases.length}</div>
          <span className="text-[11px] text-slate-500">Follow-up to confirm DL expiry</span>
        </div>

        <div
          onClick={() => setActiveFilter('completed')}
          className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 shadow-xs cursor-pointer hover:border-emerald-500 transition"
        >
          <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            Renewals Completed
          </span>
          <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
            {cases.filter((c) => c.follow_up_status === 'completed').length}
          </div>
          <span className="text-[11px] text-slate-500">Next reminder set to new expiry</span>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All Cases' },
              { id: 'due', label: `Renewals Due (${dueCases.length})` },
              { id: 'unknown', label: `Unknown Expiry (${unknownCases.length})` },
              { id: 'completed', label: 'Completed' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                activeFilter === tab.id
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search customer, phone, DL #..."
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
          />
        </div>
      </div>

      {/* Renewal Cases List */}
      {filteredCases.length === 0 ? (
        <div className="text-center py-14 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-2">
          <FileCheck2 className="w-11 h-11 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">No renewal cases found</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Click &ldquo;Start Renewal&rdquo; on any Licence Renewal enquiry in the Enquiries page to create and track a renewal case.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredCases.map((rc) => {
            const isHighlighted = highlightCaseId === rc.id;
            const waText = rc.licence_expiry_date
              ? `Hello ${rc.full_name}, this is Gym Driving School regarding your Driving Licence renewal (expiry: ${formatDate(rc.licence_expiry_date)}). Let us know when you can share your documents for RTO renewal.`
              : `Hello ${rc.full_name}, this is Gym Driving School following up on your Driving Licence renewal enquiry. Could you please share your current Driving Licence number or expiry date?`;

            return (
              <div
                key={rc.id}
                className={`p-5 rounded-2xl bg-white dark:bg-slate-900 border transition shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-4 ${
                  isHighlighted
                    ? 'border-teal-500 ring-2 ring-teal-500/20'
                    : rc.isOverdue
                    ? 'border-rose-300 dark:border-rose-900/60'
                    : rc.isDue
                    ? 'border-amber-300 dark:border-amber-900/60'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">{rc.full_name}</span>
                    {getFollowUpBadge(rc.follow_up_status)}

                    {rc.expiry_unknown || !rc.licence_expiry_date ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <HelpCircle className="w-3 h-3" />
                        Expiry Unknown — Follow-up Needed
                      </span>
                    ) : rc.isOverdue ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300">
                        <AlertTriangle className="w-3 h-3" />
                        Overdue by {Math.abs(rc.daysRemaining || 0)} day(s)
                      </span>
                    ) : rc.isDue ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                        <Clock className="w-3 h-3" />
                        Due in {rc.daysRemaining} day(s)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <Calendar className="w-3 h-3" />
                        {rc.daysRemaining} days until expiry
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
                    <span>
                      Mobile: <strong className="font-mono text-teal-600 dark:text-teal-400">{rc.phone}</strong>
                    </span>
                    <span>
                      Expiry Date:{' '}
                      <strong className="font-mono">
                        {rc.licence_expiry_date && !rc.expiry_unknown ? formatDate(rc.licence_expiry_date) : 'Unknown'}
                      </strong>
                    </span>
                    {rc.licence_number && (
                      <span>
                        DL #: <strong className="font-mono">{rc.licence_number}</strong>
                      </span>
                    )}
                    {rc.last_completed_at && (
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        Last Renewed: {formatDate(rc.last_completed_at)}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400">
                      Source: {rc.source || 'Unknown'}{rc.campaign ? ` (${rc.campaign})` : ''}
                    </span>
                  </div>

                  {rc.notes && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/60 px-3 py-1.5 rounded-lg">
                      {rc.notes}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 justify-end pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800">
                  <a
                    href={getWhatsAppUrl(rc.phone, waText)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={getTelUrl(rc.phone)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                  >
                    <Phone className="w-3.5 h-3.5 text-blue-500" />
                    <span>Call</span>
                  </a>

                  <select
                    value={rc.follow_up_status}
                    onChange={(e) => handleQuickStatusChange(rc.id, e.target.value as RenewalFollowUpStatus)}
                    className="px-2.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-semibold"
                  >
                    <option value="pending">Status: Pending</option>
                    <option value="contacted">Status: Contacted</option>
                    <option value="documents_collected">Status: Docs Collected</option>
                    <option value="submitted">Status: Submitted</option>
                    {isAdmin && <option value="completed">Status: Renewed</option>}
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditModal(rc)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Update Details</span>
                  </button>

                  {rc.history && rc.history.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setHistoryCase(rc)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <History className="w-3.5 h-3.5 text-purple-500" />
                      <span>History ({rc.history.length})</span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => openCompleteModal(rc)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white shadow-xs"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Complete</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {highlightCaseId && (
        <div className="text-right">
          <button
            type="button"
            onClick={() => setSearchParams({})}
            className="text-xs font-semibold text-teal-600 hover:underline"
          >
            Clear case highlight
          </button>
        </div>
      )}

      {/* Update Details Modal */}
      <Modal
        isOpen={Boolean(editingCase)}
        onClose={() => setEditingCase(null)}
        title="Update Renewal Case Details"
        description={editingCase ? `${editingCase.full_name} (${editingCase.phone})` : ''}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Driving Licence Number
              </label>
              <input
                type="text"
                value={editLicenceNo}
                onChange={(e) => setEditLicenceNo(e.target.value.toUpperCase())}
                placeholder="e.g. KA0320160012345"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Follow-up Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as RenewalFollowUpStatus)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-semibold"
              >
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="documents_collected">Documents Collected</option>
                <option value="submitted">Submitted at RTO</option>
                {isAdmin && <option value="completed">Completed / Renewed</option>}
              </select>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
                Current Licence Expiry Date
              </label>
              <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={editExpiryUnknown}
                  onChange={(e) => {
                    setEditExpiryUnknown(e.target.checked);
                    if (e.target.checked) setEditExpiryDate('');
                  }}
                  className="rounded text-teal-600"
                />
                <span>Expiry Unknown (Keep in Follow-up)</span>
              </label>
            </div>

            {!editExpiryUnknown && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="date"
                  value={editExpiryDate}
                  onChange={(e) => setEditExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500 mb-1">
                    Reminder Lead Days
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={180}
                    value={editReminderDays}
                    onChange={(e) => setEditReminderDays(Number(e.target.value))}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
                  />
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Staff Notes
            </label>
            <textarea
              rows={3}
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingCase(null)}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white"
            >
              Save Case
            </button>
          </div>
        </form>
      </Modal>

      {/* Complete Renewal Modal (Admin Only) */}
      <Modal
        isOpen={Boolean(completingCase)}
        onClose={() => setCompletingCase(null)}
        title="Mark Licence Renewal Complete"
        description={
          completingCase
            ? `Save completion date & new expiry date for ${completingCase.full_name}`
            : ''
        }
      >
        {!isAdmin ? (
          <div className="p-4 rounded-xl bg-rose-50 text-rose-700 text-xs flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Only Admin can mark a licence renewal complete.</span>
          </div>
        ) : (
          <form onSubmit={handleCompleteSubmit} className="space-y-4">
            {completeError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                {completeError}
              </div>
            )}

            <div className="p-3 rounded-xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-800 text-xs text-teal-800 dark:text-teal-200">
              Previous expiry history is automatically preserved, and the <strong>New Expiry Date</strong> will schedule the next 30-day renewal reminder.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Renewal Completion Date *
                </label>
                <input
                  type="date"
                  required
                  value={completionDate}
                  onChange={(e) => setCompletionDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  New Licence Expiry Date *
                </label>
                <input
                  type="date"
                  required
                  value={newExpiryDate}
                  onChange={(e) => setNewExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Updated Driving Licence Number (Optional)
              </label>
              <input
                type="text"
                value={completeLicenceNo}
                onChange={(e) => setCompleteLicenceNo(e.target.value.toUpperCase())}
                placeholder="e.g. KA0320260098765"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Completion Remarks
              </label>
              <textarea
                rows={2}
                value={completeNotes}
                onChange={(e) => setCompleteNotes(e.target.value)}
                placeholder="e.g. Renewed smart card received from RTO"
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCompletingCase(null)}
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-5 py-2 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Confirm &amp; Save Renewal</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* History Modal */}
      <Modal
        isOpen={Boolean(historyCase)}
        onClose={() => setHistoryCase(null)}
        title="Renewal Completion History"
        description={historyCase ? `${historyCase.full_name} (${historyCase.phone})` : ''}
      >
        {historyCase && (
          <div className="space-y-3">
            {(historyCase.history || []).map((h, i) => (
              <div
                key={h.id}
                className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1 text-xs"
              >
                <div className="flex items-center justify-between font-bold text-slate-900 dark:text-white">
                  <span>Cycle #{i + 1} — Completed {formatDate(h.completed_date)}</span>
                  <span className="text-emerald-600 font-mono">New Expiry: {formatDate(h.new_expiry_date)}</span>
                </div>
                <div className="text-slate-500">
                  Previous Expiry: {h.previous_expiry_date ? formatDate(h.previous_expiry_date) : 'Unknown'}
                </div>
                {h.notes && <p className="text-slate-600 dark:text-slate-300 italic">{h.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </Modal>

      {/* New Renewal Entry Modal (node 28:36249) */}
      <Modal
        isOpen={isNewEntryOpen}
        onClose={() => setIsNewEntryOpen(false)}
        title="+ New Renewal Entry"
        description="Start a case for a walk-in or phone request, even if the customer has no training history."
        maxWidth="2xl"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
          <form onSubmit={handleSaveNewRenewalEntry} className="md:col-span-8 space-y-4">
            {newEntryError && (
              <div className="p-3 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[12px] text-[#9d3439] space-y-2">
                <p className="font-semibold">{newEntryError}</p>
                {duplicateCaseFound && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsNewEntryOpen(false);
                      setSearchParams({ caseId: duplicateCaseFound.id });
                      openEditModal(duplicateCaseFound);
                    }}
                    className="text-[12px] font-bold underline cursor-pointer"
                  >
                    Open existing case for {duplicateCaseFound.full_name} →
                  </button>
                )}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Full name *</label>
                <input
                  type="text"
                  required
                  placeholder="Nandini Patil"
                  value={newEntryForm.full_name}
                  onChange={(e) => setNewEntryForm({ ...newEntryForm, full_name: e.target.value })}
                  className="dd-input w-full px-3"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Mobile number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+91 90000 01425"
                  value={newEntryForm.phone}
                  onChange={(e) => setNewEntryForm({ ...newEntryForm, phone: e.target.value })}
                  className="dd-input w-full px-3"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Source</label>
                <select
                  value={newEntryForm.source}
                  onChange={(e) =>
                    setNewEntryForm({
                      ...newEntryForm,
                      source: e.target.value as 'phone' | 'whatsapp' | 'other',
                    })
                  }
                  className="dd-input w-full px-3"
                >
                  <option value="phone">Phone</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200">
                    Current expiry date (if known)
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-[11px] text-[#435878] dark:text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={newEntryForm.expiry_unknown}
                      onChange={(e) =>
                        setNewEntryForm({
                          ...newEntryForm,
                          expiry_unknown: e.target.checked,
                          licence_expiry_date: e.target.checked ? '' : newEntryForm.licence_expiry_date,
                        })
                      }
                      className="accent-[#042d65]"
                    />
                    Unknown
                  </label>
                </div>
                <input
                  type="date"
                  disabled={newEntryForm.expiry_unknown}
                  value={newEntryForm.licence_expiry_date}
                  onChange={(e) =>
                    setNewEntryForm({
                      ...newEntryForm,
                      licence_expiry_date: e.target.value,
                      expiry_unknown: false,
                    })
                  }
                  className="dd-input w-full px-3 disabled:opacity-50"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Follow-up date</label>
              <input
                type="date"
                value={newEntryForm.follow_up_date}
                onChange={(e) => setNewEntryForm({ ...newEntryForm, follow_up_date: e.target.value })}
                className="dd-input w-full px-3"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Notes</label>
              <input
                type="text"
                placeholder="Customer requested help by phone."
                value={newEntryForm.notes}
                onChange={(e) => setNewEntryForm({ ...newEntryForm, notes: e.target.value })}
                className="dd-input w-full px-3"
              />
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-[10px] bg-[#042d65] hover:bg-[#032350] text-white text-[13px] font-semibold cursor-pointer"
              >
                Save renewal entry
              </button>
              <button
                type="button"
                onClick={() => setIsNewEntryOpen(false)}
                className="px-4 py-2.5 rounded-[10px] bg-white dark:bg-slate-800 border border-[#d5e1f0] dark:border-slate-700 text-[#042d65] dark:text-slate-200 text-[13px] font-semibold hover:bg-[#f4f7fc] dark:hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>

          <div className="md:col-span-4 bg-[#dde9f8] dark:bg-slate-800 border border-[#c6daf6] dark:border-slate-700 rounded-[12px] p-4 space-y-2">
            <h4 className="text-[15px] font-semibold text-[#071e40] dark:text-white">Before you save</h4>
            <p className="text-[12px] text-[#435878] dark:text-slate-300 leading-[1.45]">
              Search by mobile number first. If a renewal is already open, use that case to avoid duplicates.
            </p>
          </div>
        </div>
      </Modal>
    </div>
  );
};
