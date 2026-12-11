import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  MessageSquare,
  Phone,
  Search,
  CheckCircle2,
  Clock,
  UserCheck,
  Archive,
  Trash2,
  ExternalLink,
  PlusCircle,
  FileText,
  UserPlus,
  RefreshCw,
  Tag,
  Megaphone,
  Calendar,
} from 'lucide-react';
import { db } from '../../lib/storage';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { useAuth } from '../../context/AuthContext';
import { formatDate, formatINR } from '../../lib/formatters';
import type {
  Enquiry,
  EnquiryStatus,
  EnquiryServiceType,
  AttributionSource,
  PaymentMode,
} from '../../types';

const SOURCE_OPTIONS: Array<{ value: AttributionSource; label: string }> = [
  { value: 'phone', label: 'Phone Call' },
  { value: 'walk_in', label: 'Walk-in' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'whatsapp', label: 'WhatsApp' },
  { value: 'direct', label: 'Direct Website' },
  { value: 'unknown', label: 'Unknown' },
];

export const EnquiriesPage: React.FC = () => {
  const { role, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedStatus, setSelectedStatus] = useState<EnquiryStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [notesModalEnquiry, setNotesModalEnquiry] = useState<Enquiry | null>(null);
  const [staffNotes, setStaffNotes] = useState('');
  const [pageError, setPageError] = useState('');

  // Manual Lead Modal State (Phone / Walk-in / Campaign)
  const [isManualModalOpen, setIsManualModalOpen] = useState(false);
  const [manualForm, setManualForm] = useState({
    full_name: '',
    phone: '',
    service_type: 'training' as EnquiryServiceType,
    package_id: '',
    offer_slug: '',
    licence_expiry_date: '',
    expiry_unknown: false,
    source: 'phone' as AttributionSource,
    campaign: '',
    notes: '',
  });
  const [manualError, setManualError] = useState('');

  // Enrolment + Offer Confirmation Modal State
  const [enrollModalEnquiry, setEnrollModalEnquiry] = useState<Enquiry | null>(null);
  const [enrollPkgId, setEnrollPkgId] = useState('');
  const [enrollOfferSlug, setEnrollOfferSlug] = useState('');
  const [enrollBirthMonthConfirmed, setEnrollBirthMonthConfirmed] = useState(false);
  const [enrollDob, setEnrollDob] = useState('');
  const [enrollLinkedId, setEnrollLinkedId] = useState('');
  const [enrollSource, setEnrollSource] = useState<AttributionSource>('unknown');
  const [enrollCampaign, setEnrollCampaign] = useState('');
  const [enrollNotes, setEnrollNotes] = useState('');
  const [enrollPayAmount, setEnrollPayAmount] = useState(0);
  const [enrollPayMode, setEnrollPayMode] = useState<PaymentMode>('upi');
  const [enrollError, setEnrollError] = useState('');

  // Re-fetch on storage or cloud sync event
  useEffect(() => {
    const handleSync = () => setRefreshKey((k) => k + 1);
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
    };
  }, []);

  const enquiries = useMemo(() => {
    return db.getEnquiries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const activePackages = useMemo(() => {
    return db.getPackages(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const publishedOffers = useMemo(() => {
    return db.getPublishedOffers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  const candidatesList = useMemo(() => {
    return db.getCandidatesWithStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]);

  // Statistics
  const stats = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === 'new').length;
    const contactedCount = enquiries.filter((e) => e.status === 'contacted').length;
    const convertedCount = enquiries.filter((e) => e.status === 'converted').length;
    return { total, newCount, contactedCount, convertedCount };
  }, [enquiries]);

  // Filtered enquiries
  const filteredEnquiries = useMemo(() => {
    return enquiries.filter((e) => {
      const matchesStatus = selectedStatus === 'all' || e.status === selectedStatus;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        e.full_name.toLowerCase().includes(q) ||
        e.phone.includes(q) ||
        e.course_interest.toLowerCase().includes(q) ||
        (e.source && e.source.toLowerCase().includes(q)) ||
        (e.campaign && e.campaign.toLowerCase().includes(q)) ||
        (e.offer_title && e.offer_title.toLowerCase().includes(q)) ||
        (e.notes && e.notes.toLowerCase().includes(q)) ||
        (e.message && e.message.toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [enquiries, selectedStatus, searchQuery]);

  // Status Change Handler
  const handleStatusChange = (id: string, newStatus: EnquiryStatus) => {
    try {
      db.updateEnquiryStatus(id, newStatus, undefined, role);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  // Start / Open Licence Renewal Case Handler (1-to-1 idempotent)
  const handleStartRenewal = (enquiry: Enquiry) => {
    try {
      setPageError('');
      const renewalCase = db.startRenewalFromEnquiry(enquiry.id, role);
      setRefreshKey((k) => k + 1);
      navigate(`/renewals?caseId=${renewalCase.id}`);
    } catch (err) {
      setPageError(err instanceof Error ? err.message : 'Unable to start renewal case.');
    }
  };

  // Open Enrolment Modal for Training Enquiries
  const [convertingId, setConvertingId] = useState<string | null>(null);

  const handleOpenEnrollModal = (enquiry: Enquiry) => {
    if (db.isRenewalEnquiry(enquiry)) {
      handleStartRenewal(enquiry);
      return;
    }
    const matchedPkg = db.matchPackageForEnquiry(enquiry);
    const candidateOffer = db.getOfferBySlugOrId(enquiry.offer_id || enquiry.offer_slug, true);
    const validOfferSlug =
      candidateOffer && db.isOfferEligibleForPackage(candidateOffer, matchedPkg.id)
        ? candidateOffer.slug
        : '';

    setEnrollModalEnquiry(enquiry);
    setEnrollPkgId(matchedPkg.id);
    setEnrollOfferSlug(validOfferSlug);
    setEnrollBirthMonthConfirmed(false);
    setEnrollDob('');
    setEnrollLinkedId('');
    setEnrollSource((enquiry.source as AttributionSource) || 'unknown');
    setEnrollCampaign(enquiry.campaign || '');
    setEnrollNotes(enquiry.notes || '');
    setEnrollPayAmount(0);
    setEnrollPayMode('upi');
    setEnrollError('');
  };

  const handleConfirmEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrollModalEnquiry) return;
    setEnrollError('');
    setConvertingId(enrollModalEnquiry.id);
    try {
      const candidate = await db.convertEnquiryToCandidateAsync(enrollModalEnquiry.id, role, {
        packageId: enrollPkgId,
        offerIdOrSlug: enrollOfferSlug || null,
        offerEligibilityConfirmed: enrollBirthMonthConfirmed,
        dateOfBirth: enrollDob || undefined,
        linkedEnrollmentId: enrollLinkedId || null,
        source: enrollSource,
        campaign: enrollCampaign.trim() || undefined,
        notes: enrollNotes.trim() || undefined,
        initialPayment:
          isAdmin && enrollPayAmount > 0
            ? { amount: Number(enrollPayAmount), mode: enrollPayMode }
            : undefined,
      });
      setEnrollModalEnquiry(null);
      setRefreshKey((k) => k + 1);
      navigate(`/candidates/${candidate.id}`);
    } catch (err) {
      setEnrollError(err instanceof Error ? err.message : 'Could not convert to candidate.');
    } finally {
      setConvertingId(null);
    }
  };

  const handleCreateManualLead = (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    if (!manualForm.full_name.trim() || !manualForm.phone.trim()) {
      setManualError('Name and phone number are required.');
      return;
    }
    const chosenPkg = activePackages.find((p) => p.id === manualForm.package_id) || activePackages[0];
    const chosenOffer =
      manualForm.service_type === 'training' && manualForm.offer_slug
        ? db.getOfferBySlugOrId(manualForm.offer_slug, true)
        : undefined;

    try {
      db.addEnquiry({
        full_name: manualForm.full_name.trim(),
        phone: manualForm.phone.trim(),
        service_type: manualForm.service_type,
        package_id: manualForm.service_type === 'training' ? chosenPkg?.id : null,
        course_interest:
          manualForm.service_type === 'licence_renewal'
            ? 'Licence Renewal'
            : chosenPkg?.name || 'Manual Training Lead',
        licence_expiry_date:
          manualForm.service_type === 'licence_renewal' && !manualForm.expiry_unknown
            ? manualForm.licence_expiry_date || null
            : null,
        expiry_unknown:
          manualForm.service_type === 'licence_renewal'
            ? manualForm.expiry_unknown || !manualForm.licence_expiry_date
            : false,
        source: manualForm.source,
        campaign: manualForm.campaign.trim() || null,
        offer_id: chosenOffer?.id || null,
        offer_slug: chosenOffer?.slug || null,
        offer_title: chosenOffer?.title || null,
        notes: manualForm.notes.trim() || undefined,
        isPortalEntry: true,
      });
      setIsManualModalOpen(false);
      setManualForm({
        full_name: '',
        phone: '',
        service_type: 'training',
        package_id: activePackages[0]?.id || '',
        offer_slug: '',
        licence_expiry_date: '',
        expiry_unknown: false,
        source: 'phone',
        campaign: '',
        notes: '',
      });
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setManualError(err instanceof Error ? err.message : 'Unable to save lead.');
    }
  };

  const [confirmDeleteEnquiry, setConfirmDeleteEnquiry] = useState<Enquiry | null>(null);

  // Delete Handler
  const handleDeleteEnquiry = (enquiry: Enquiry) => {
    setConfirmDeleteEnquiry(enquiry);
  };

  // Save Staff Notes Handler
  const handleSaveNotes = (e: React.FormEvent) => {
    e.preventDefault();
    if (!notesModalEnquiry) return;
    try {
      db.updateEnquiryStatus(notesModalEnquiry.id, notesModalEnquiry.status, staffNotes, role);
      setNotesModalEnquiry(null);
      setStaffNotes('');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      console.error('Failed to save staff notes:', err);
    }
  };

  const formatDateTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return (
        d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) +
        ', ' +
        d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true })
      );
    } catch {
      return dateStr;
    }
  };

  const getStatusBadge = (status: EnquiryStatus) => {
    switch (status) {
      case 'new':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-300 dark:border-amber-800 animate-pulse">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            <span>New Lead</span>
          </span>
        );
      case 'contacted':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
            <Clock className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
            <span>Contacted</span>
          </span>
        );
      case 'converted':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Enrolled Student</span>
          </span>
        );
      case 'archived':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
            <Archive className="w-3.5 h-3.5" />
            <span>Archived</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {pageError && (
        <div className="p-3.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-300 text-xs font-semibold flex items-center justify-between">
          <span>{pageError}</span>
          <button type="button" onClick={() => setPageError('')} className="underline ml-3 cursor-pointer">
            Dismiss
          </button>
        </div>
      )}
      {/* Page Title & Action Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight flex items-center gap-2.5">
            <MessageSquare className="w-7 h-7 text-teal-600 dark:text-teal-400" />
            <span>Website Enquiries & Leads</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time leads submitted by potential students from your public landing page.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <button
            type="button"
            onClick={() => {
              setManualForm((prev) => ({
                ...prev,
                package_id: prev.package_id || activePackages[0]?.id || '',
              }));
              setManualError('');
              setIsManualModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-xs transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Add Phone / Walk-in Lead</span>
          </button>
          <a
            href="/contact"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 transition border border-slate-200 dark:border-slate-700"
          >
            <ExternalLink className="w-4 h-4 text-slate-400" />
            <span>Preview Public Form</span>
          </a>
        </div>
      </div>

      {/* 4 Counter Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 text-xs font-semibold uppercase tracking-wider">
            <span>Total Enquiries</span>
            <MessageSquare className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-2">
            {stats.total}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-900/60 shadow-xs">
          <div className="flex items-center justify-between text-amber-600 dark:text-amber-400 text-xs font-semibold uppercase tracking-wider">
            <span>New (Action Needed)</span>
            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-600 dark:text-amber-400 mt-2">
            {stats.newCount}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-blue-200 dark:border-blue-900/60 shadow-xs">
          <div className="flex items-center justify-between text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
            <span>Contacted</span>
            <Clock className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 dark:text-blue-400 mt-2">
            {stats.contactedCount}
          </div>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-900/60 shadow-xs">
          <div className="flex items-center justify-between text-emerald-600 dark:text-emerald-400 text-xs font-semibold uppercase tracking-wider">
            <span>Converted to Students</span>
            <UserCheck className="w-4 h-4 text-emerald-500" />
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-2">
            {stats.convertedCount}
          </div>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800">
        {/* Status Filter Buttons */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {(
            [
              { id: 'all', label: 'All Leads' },
              { id: 'new', label: 'New Leads', count: stats.newCount },
              { id: 'contacted', label: 'Attended / Contacted', count: stats.contactedCount },
              { id: 'converted', label: 'Enrolled Students', count: stats.convertedCount },
              { id: 'archived', label: 'Archived' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedStatus(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center gap-1.5 ${
                selectedStatus === tab.id
                  ? 'bg-teal-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <span>{tab.label}</span>
              {'count' in tab && tab.count !== undefined && tab.count > 0 && (
                <span
                  className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                    selectedStatus === tab.id
                      ? 'bg-white text-teal-700'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Search Input */}
        <div className="relative sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search leads by name, phone..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
          />
        </div>
      </div>

      {/* Enquiries List / Table */}
      {filteredEnquiries.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-3">
          <MessageSquare className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-700 dark:text-slate-200">
            No enquiries found
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {searchQuery
              ? 'No leads matched your search query. Try clearing the filter.'
              : 'Enquiries submitted through your public website landing page will automatically appear here.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredEnquiries.map((enquiry) => {
            const cleanPhone = enquiry.phone.replace(/[^0-9]/g, '');
            const isRenewal = db.isRenewalEnquiry(enquiry);
            const linkedRenewal = isRenewal ? db.getRenewalCaseByEnquiryId(enquiry.id) : undefined;
            const whatsappText = encodeURIComponent(
              isRenewal
                ? `Hello ${enquiry.full_name}, thank you for requesting Licence Renewal Assistance at Gym Driving School. Let us know when you would like to bring your documents.`
                : `Hello ${enquiry.full_name}, thank you for inquiring about "${enquiry.course_interest}" at Gym Driving School. We have flexible morning and evening batches available. When would you like to begin your training?`
            );

            return (
              <div
                key={enquiry.id}
                className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs hover:border-slate-300 dark:hover:border-slate-700 transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
              >
                {/* Left: Lead Identity & Course Details */}
                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-lg font-bold text-slate-900 dark:text-white">
                      {enquiry.full_name}
                    </span>
                    {isRenewal && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                        <RefreshCw className="w-3 h-3" />
                        <span>Licence Renewal</span>
                      </span>
                    )}
                    {getStatusBadge(enquiry.status)}
                    <span className="text-xs text-slate-400">
                      Received: {formatDateTime(enquiry.created_at)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    <div className="flex items-center gap-1.5 font-medium">
                      <span className="text-slate-400">Phone:</span>
                      <a
                        href={`tel:${enquiry.phone}`}
                        className="text-teal-600 dark:text-teal-400 font-bold hover:underline"
                      >
                        {enquiry.phone}
                      </a>
                    </div>

                    {isRenewal ? (
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">Licence Expiry:</span>
                        <span className="px-2.5 py-0.5 rounded-md font-semibold bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900 inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {enquiry.licence_expiry_date
                            ? formatDate(enquiry.licence_expiry_date)
                            : 'Unknown (Follow-up needed)'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="text-slate-400">Interested Course:</span>
                        <span className="px-2.5 py-0.5 rounded-md font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                          {enquiry.course_interest}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Attribution & Offer Badges */}
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold border border-slate-200 dark:border-slate-700">
                      <Megaphone className="w-3 h-3 text-slate-400" />
                      <span>Source: {enquiry.source || 'Unknown'}</span>
                    </span>
                    {enquiry.campaign && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 font-semibold border border-purple-200 dark:border-purple-800">
                        <span>Campaign: {enquiry.campaign}</span>
                      </span>
                    )}
                    {(enquiry.offer_title || enquiry.offer_slug) && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-semibold border border-teal-200 dark:border-teal-800">
                        <Tag className="w-3 h-3" />
                        <span>Offer: {enquiry.offer_title || enquiry.offer_slug}</span>
                      </span>
                    )}
                  </div>

                  {/* Student Message */}
                  {enquiry.message && (
                    <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-600 dark:text-slate-300 border border-slate-100 dark:border-slate-800 italic">
                      &ldquo;{enquiry.message}&rdquo;
                    </div>
                  )}

                  {/* Staff Internal Notes */}
                  {enquiry.notes && (
                    <div className="flex items-center gap-2 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 px-3 py-1.5 rounded-lg border border-amber-200 dark:border-amber-900/50">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span><strong>Staff Note:</strong> {enquiry.notes}</span>
                    </div>
                  )}
                </div>

                {/* Right: Quick Action Buttons (WhatsApp, Phone Call, Convert, Notes) */}
                <div className="flex flex-wrap items-center gap-2 self-stretch lg:self-auto justify-end pt-3 lg:pt-0 border-t lg:border-t-0 border-slate-100 dark:border-slate-800 w-full lg:w-auto">
                  {/* WhatsApp Quick Reply */}
                  <a
                    href={`https://wa.me/91${cleanPhone}?text=${whatsappText}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      if (enquiry.status === 'new') {
                        handleStatusChange(enquiry.id, 'contacted');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs active:scale-95 transition"
                    title="1-Click WhatsApp greeting (Marks lead as Attended)"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>

                  {/* Phone Call Link */}
                  <a
                    href={`tel:${enquiry.phone}`}
                    onClick={() => {
                      if (enquiry.status === 'new') {
                        handleStatusChange(enquiry.id, 'contacted');
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 active:scale-95 transition"
                    title="Call Lead (Marks lead as Attended)"
                  >
                    <Phone className="w-3.5 h-3.5 text-blue-500" />
                    <span>Call</span>
                  </a>

                  {/* Primary Conversion Action: Start Renewal OR Enroll as Student */}
                  {isRenewal ? (
                    <button
                      type="button"
                      onClick={() => handleStartRenewal(enquiry)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs active:scale-95 transition cursor-pointer"
                      title="Open or create linked licence renewal case (no training enrolment)"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>{linkedRenewal ? 'Open Renewal Case' : 'Start Renewal'}</span>
                    </button>
                  ) : (
                    enquiry.status !== 'converted' && (
                      <button
                        type="button"
                        disabled={convertingId === enquiry.id}
                        onClick={() => handleOpenEnrollModal(enquiry)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 disabled:opacity-60 text-white shadow-xs active:scale-95 transition cursor-pointer"
                        title="Confirm package, offer terms, and enroll as student"
                      >
                        {convertingId === enquiry.id ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Enrolling...</span>
                          </>
                        ) : (
                          <>
                            <UserPlus className="w-3.5 h-3.5" />
                            <span>Enroll as Student</span>
                          </>
                        )}
                      </button>
                    )
                  )}

                  {/* Status Dropdown */}
                  <select
                    value={enquiry.status}
                    onChange={(e) => handleStatusChange(enquiry.id, e.target.value as EnquiryStatus)}
                    className="px-2.5 py-2 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-semibold focus:outline-none"
                  >
                    <option value="new">Status: New</option>
                    <option value="contacted">Status: Contacted</option>
                    <option value="converted">Status: Converted</option>
                    <option value="archived">Status: Archived</option>
                  </select>

                  {/* Staff Notes Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setNotesModalEnquiry(enquiry);
                      setStaffNotes(enquiry.notes || '');
                    }}
                    className="p-2 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                    title="Add / Edit Staff Note"
                  >
                    <FileText className="w-4 h-4" />
                  </button>

                  {/* Delete Enquiry */}
                  <button
                    type="button"
                    onClick={() => handleDeleteEnquiry(enquiry)}
                    className="p-2 rounded-xl text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 transition"
                    title="Delete lead"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Staff Notes Modal */}
      {notesModalEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-teal-600" />
                <span>Staff Follow-Up Note</span>
              </h3>
              <button
                type="button"
                onClick={() => setNotesModalEnquiry(null)}
                className="text-slate-400 hover:text-slate-600 text-sm font-bold"
              >
                &times;
              </button>
            </div>

            <div>
              <span className="text-xs text-slate-500 block">Lead:</span>
              <strong className="text-sm text-slate-900 dark:text-white">
                {notesModalEnquiry.full_name} ({notesModalEnquiry.phone})
              </strong>
            </div>

            <form onSubmit={handleSaveNotes} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Internal Notes (e.g. called on Monday, interested in morning 7 AM batch, will confirm after salary)
                </label>
                <textarea
                  rows={4}
                  value={staffNotes}
                  onChange={(e) => setStaffNotes(e.target.value)}
                  placeholder="Enter follow-up details..."
                  className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNotesModalEnquiry(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-xs"
                >
                  Save Note
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Enrolment & Offer Confirmation Modal */}
      {enrollModalEnquiry && (() => {
        const selectedPkg =
          activePackages.find((p) => p.id === enrollPkgId) || db.matchPackageForEnquiry(enrollModalEnquiry);
        const eligibleOffersForPkg = publishedOffers.filter((o) =>
          db.isOfferEligibleForPackage(o, selectedPkg?.id)
        );
        const selectedOfferObj = eligibleOffersForPkg.find((o) => o.slug === enrollOfferSlug);
        const pricingPreview = db.calculateOfferPricing({
          offer: selectedOfferObj,
          originalFee: selectedPkg?.fee || 0,
          eligibilityConfirmed:
            selectedOfferObj?.benefit_type === 'percentage_discount'
              ? enrollBirthMonthConfirmed
              : true,
          hasLinkedPartner: Boolean(enrollLinkedId),
        });
        const requestedUnavailableOffer =
          (enrollModalEnquiry.offer_id || enrollModalEnquiry.offer_slug) &&
          !db.getOfferBySlugOrId(enrollModalEnquiry.offer_id || enrollModalEnquiry.offer_slug, true);

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Confirm Enrolment &amp; Offer Terms
                  </h3>
                  <p className="text-xs text-slate-500">
                    {enrollModalEnquiry.full_name} ({enrollModalEnquiry.phone})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setEnrollModalEnquiry(null)}
                  className="text-slate-400 hover:text-slate-600 text-lg font-bold"
                >
                  &times;
                </button>
              </div>

              {enrollError && (
                <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                  {enrollError}
                </div>
              )}

              {requestedUnavailableOffer && (
                <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-xs">
                  The offer referenced on this enquiry is currently unpublished or unavailable. Enrolment defaults to regular package terms unless an active published offer is chosen.
                </div>
              )}

              <form onSubmit={handleConfirmEnroll} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Training Package *
                  </label>
                  <select
                    value={selectedPkg?.id || ''}
                    onChange={(e) => {
                      const nextPkgId = e.target.value;
                      setEnrollPkgId(nextPkgId);
                      const curOffer = publishedOffers.find((o) => o.slug === enrollOfferSlug);
                      if (curOffer && !db.isOfferEligibleForPackage(curOffer, nextPkgId)) {
                        setEnrollOfferSlug('');
                      }
                    }}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    {activePackages.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} — {formatINR(p.fee)} ({p.total_classes} classes)
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Applied Published Offer (Snapshot Frozen at Enrolment)
                  </label>
                  <select
                    value={enrollOfferSlug}
                    onChange={(e) => setEnrollOfferSlug(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  >
                    <option value="">Regular Package Terms (No Offer)</option>
                    {eligibleOffersForPkg.map((o) => (
                      <option key={o.id} value={o.slug}>
                        {o.title} ({o.badge})
                      </option>
                    ))}
                  </select>
                </div>

                {selectedOfferObj?.benefit_type === 'percentage_discount' && (
                  <div className="p-3.5 rounded-xl bg-teal-50/70 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800 space-y-2.5">
                    <div className="text-xs font-bold text-teal-900 dark:text-teal-200">
                      Birthday Month Eligibility Verification
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                          Date of Birth (Optional)
                        </label>
                        <input
                          type="date"
                          value={enrollDob}
                          onChange={(e) => setEnrollDob(e.target.value)}
                          className="w-full px-2.5 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800"
                        />
                      </div>
                      <label className="flex items-start gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200 pt-3 sm:pt-4 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enrollBirthMonthConfirmed}
                          onChange={(e) => setEnrollBirthMonthConfirmed(e.target.checked)}
                          className="mt-0.5 rounded border-slate-300 text-teal-600"
                        />
                        <span>Confirm new learner &amp; birthday month ID checked</span>
                      </label>
                    </div>
                  </div>
                )}

                {isAdmin && selectedOfferObj?.benefit_type === 'fixed_discount' && (
                  <div className="p-3.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-2">
                    <label className="block text-xs font-bold text-indigo-900 dark:text-indigo-200">
                      Pair With Friend / Family Enrolment (Optional now, or link later)
                    </label>
                    <select
                      value={enrollLinkedId}
                      onChange={(e) => setEnrollLinkedId(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-800"
                    >
                      <option value="">Link later from Candidate Detail</option>
                      {candidatesList
                        .filter((c) => c.active_enrollment && !c.active_enrollment.linked_enrollment_id)
                        .map((c) => (
                          <option key={c.id} value={c.active_enrollment!.id}>
                            {c.full_name} ({c.mobile}) — {c.active_enrollment!.package_name}
                          </option>
                        ))}
                    </select>
                    <p className="text-[11px] text-indigo-700 dark:text-indigo-300">
                      Discount of {formatINR(selectedOfferObj.discount_amount || 0)} applies once to each learner once both linked enrolments are confirmed.
                    </p>
                  </div>
                )}

                {/* Fee Breakdown Snapshot Card (Admin only) */}
                {isAdmin && (
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-1.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Original Package Fee:</span>
                    <span className="font-mono font-bold text-slate-900 dark:text-white">
                      {formatINR(pricingPreview.originalFee)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Offer Discount Applied:</span>
                    <span className="font-mono font-bold text-emerald-600">
                      -{formatINR(pricingPreview.discountAmount)}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1.5 text-sm">
                    <span className="font-extrabold text-slate-900 dark:text-white">Agreed Course Fee:</span>
                    <span className="font-mono font-black text-teal-600">
                      {formatINR(pricingPreview.agreedFee)}
                    </span>
                  </div>
                  {selectedOfferObj && (
                    <p className="text-[11px] text-slate-500 pt-1">
                      Terms: {selectedOfferObj.terms || selectedOfferObj.eligibility}
                    </p>
                  )}
                </div>
                )}

                {/* Attribution Confirmation */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Lead Source
                    </label>
                    <select
                      value={enrollSource}
                      onChange={(e) => setEnrollSource(e.target.value as AttributionSource)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {SOURCE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Campaign Tag
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. local-route"
                      value={enrollCampaign}
                      onChange={(e) => setEnrollCampaign(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    />
                  </div>
                </div>

                {isAdmin && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Initial Payment Received Now (₹)
                      </label>
                      <input
                        type="number"
                        min={0}
                        max={pricingPreview.agreedFee}
                        value={enrollPayAmount || ''}
                        placeholder={
                          pricingPreview.paymentPlan === 'two_installments'
                            ? `Suggested 50%: ${Math.round(pricingPreview.agreedFee / 2)}`
                            : '0'
                        }
                        onChange={(e) => setEnrollPayAmount(Number(e.target.value))}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                        Payment Mode
                      </label>
                      <select
                        value={enrollPayMode}
                        onChange={(e) => setEnrollPayMode(e.target.value as PaymentMode)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                      >
                        <option value="upi">UPI / QR</option>
                        <option value="cash">Cash</option>
                        <option value="card">Card</option>
                        <option value="bank_transfer">Bank Transfer</option>
                      </select>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Enrolment Notes
                  </label>
                  <input
                    type="text"
                    value={enrollNotes}
                    onChange={(e) => setEnrollNotes(e.target.value)}
                    placeholder="Optional onboarding details..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setEnrollModalEnquiry(null)}
                    className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={convertingId === enrollModalEnquiry.id}
                    className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-xs disabled:opacity-60 cursor-pointer"
                  >
                    {convertingId === enrollModalEnquiry.id ? 'Creating Student...' : 'Confirm & Enroll Student'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}

      {/* Manual Phone / Walk-in Lead Modal */}
      {isManualModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Log Phone / Walk-in / Campaign Lead
              </h3>
              <button
                type="button"
                onClick={() => setIsManualModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                &times;
              </button>
            </div>

            {manualError && (
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
                {manualError}
              </div>
            )}

            <form onSubmit={handleCreateManualLead} className="space-y-3.5">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Service Type *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setManualForm({ ...manualForm, service_type: 'training' })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      manualForm.service_type === 'training'
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Driving Training
                  </button>
                  <button
                    type="button"
                    onClick={() => setManualForm({ ...manualForm, service_type: 'licence_renewal' })}
                    className={`py-2 px-3 rounded-xl text-xs font-bold border cursor-pointer ${
                      manualForm.service_type === 'licence_renewal'
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    Licence Renewal
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={manualForm.full_name}
                    onChange={(e) => setManualForm({ ...manualForm, full_name: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={manualForm.phone}
                    onChange={(e) => setManualForm({ ...manualForm, phone: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Lead Source *
                  </label>
                  <select
                    value={manualForm.source}
                    onChange={(e) =>
                      setManualForm({ ...manualForm, source: e.target.value as AttributionSource })
                    }
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  >
                    {SOURCE_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Campaign (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. summer-batch"
                    value={manualForm.campaign}
                    onChange={(e) => setManualForm({ ...manualForm, campaign: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                  />
                </div>
              </div>

              {manualForm.service_type === 'training' ? (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Interested Package
                    </label>
                    <select
                      value={manualForm.package_id}
                      onChange={(e) => setManualForm({ ...manualForm, package_id: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      {activePackages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatINR(p.fee)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Published Offer (Optional)
                    </label>
                    <select
                      value={manualForm.offer_slug}
                      onChange={(e) => setManualForm({ ...manualForm, offer_slug: e.target.value })}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                    >
                      <option value="">None / Regular Terms</option>
                      {publishedOffers
                        .filter((o) =>
                          db.isOfferEligibleForPackage(
                            o,
                            manualForm.package_id || activePackages[0]?.id
                          )
                        )
                        .map((o) => (
                          <option key={o.id} value={o.slug}>
                            {o.title}
                          </option>
                        ))}
                    </select>
                  </div>
                </>
              ) : (
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Licence Expiry Date (If Known)
                    </label>
                    <input
                      type="date"
                      disabled={manualForm.expiry_unknown}
                      value={manualForm.licence_expiry_date}
                      onChange={(e) =>
                        setManualForm({ ...manualForm, licence_expiry_date: e.target.value })
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 disabled:opacity-50"
                    />
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={manualForm.expiry_unknown}
                      onChange={(e) =>
                        setManualForm({
                          ...manualForm,
                          expiry_unknown: e.target.checked,
                          licence_expiry_date: e.target.checked ? '' : manualForm.licence_expiry_date,
                        })
                      }
                    />
                    <span>Customer does not know exact expiry date</span>
                  </label>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Staff Notes
                </label>
                <textarea
                  rows={2}
                  value={manualForm.notes}
                  onChange={(e) => setManualForm({ ...manualForm, notes: e.target.value })}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsManualModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-xs cursor-pointer"
                >
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(confirmDeleteEnquiry)}
        onClose={() => setConfirmDeleteEnquiry(null)}
        onConfirm={() => {
          if (!confirmDeleteEnquiry) return;
          db.deleteEnquiry(confirmDeleteEnquiry.id, role);
          setRefreshKey((k) => k + 1);
        }}
        title="Remove Enquiry"
        message={
          confirmDeleteEnquiry
            ? `Are you sure you want to remove the enquiry from "${confirmDeleteEnquiry.full_name}"?`
            : ''
        }
        confirmLabel="Remove Enquiry"
      />
    </div>
  );
};
