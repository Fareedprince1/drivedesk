import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  AlertCircle,
  Car,
  FileCheck2,
  Clock,
  ArrowRight,
  CheckCircle2,
  FileText,
  RefreshCw,
  Tag,
  Users,
  GraduationCap,
} from 'lucide-react';
import type { LandingOfferConfig, RenewalCase } from '../types';
import { db } from '../lib/storage';
import { formatINR, formatDate, formatTime12, formatPhone, getWhatsAppUrl, getTodayIST, addDaysYMD } from '../lib/formatters';
import { Badge, getStatusBadgeVariant } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { useAuth } from '../context/AuthContext';

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, isAdmin, role } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [renewalTab, setRenewalTab] = useState<'due' | 'unknown'>('due');
  const [completingCase, setCompletingCase] = useState<RenewalCase | null>(null);
  const [completionDateInput, setCompletionDateInput] = useState(() => getTodayIST());
  const [newExpiryInput, setNewExpiryInput] = useState('');
  const [completionLicenceInput, setCompletionLicenceInput] = useState('');
  const [completionNotesInput, setCompletionNotesInput] = useState('');
  const [completionError, setCompletionError] = useState('');
  const [offerToggleError, setOfferToggleError] = useState('');

  React.useEffect(() => {
    const handleSync = () => setRefreshKey((k) => k + 1);
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
    };
  }, []);

  void refreshKey;

  const today = getTodayIST();
  const candidates = db.getCandidatesWithStats();
  const appointments = db.getAppointments();
  const payments = db.getPayments();
  const expenses = db.getExpenses();
  const vehicles = db.getVehicles();
  const instructors = db.getInstructors();
  const rtoList = db.getRTORecords();
  const notes = db.getCandidateNotes();
  const enquiries = db.getEnquiries();
  const dueRenewals = isAdmin ? db.getDueRenewalCases() : [];
  const unknownRenewals = isAdmin ? db.getUnknownExpiryRenewalCases() : [];
  const adminOffers = isAdmin ? db.getOffers() : [];
  const landingConfig = isAdmin ? db.getLandingConfig() : null;
  const isOffersSectionEnabled = landingConfig?.sections?.offers !== false;

  const handleToggleOffersSection = () => {
    if (!landingConfig) return;
    setOfferToggleError('');
    const updated = {
      ...landingConfig,
      sections: {
        ...landingConfig.sections,
        offers: !isOffersSectionEnabled,
      },
    };
    db.saveLandingConfig(updated, role);
    setRefreshKey((k) => k + 1);
  };

  const handleToggleSingleOfferStatus = (offer: LandingOfferConfig) => {
    setOfferToggleError('');
    try {
      const nextStatus = offer.status === 'published' ? 'draft' : 'published';
      db.updateOffer(offer.id, { status: nextStatus }, role);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setOfferToggleError(err instanceof Error ? err.message : 'Unable to toggle offer.');
    }
  };

  const handleOpenCompleteRenewal = (rc: RenewalCase) => {
    setCompletingCase(rc);
    setCompletionDateInput(getTodayIST());
    const baseYear = new Date().getFullYear() + 5;
    setNewExpiryInput(`${baseYear}-${getTodayIST().slice(5)}`);
    setCompletionLicenceInput(rc.licence_number || '');
    setCompletionNotesInput('');
    setCompletionError('');
  };

  const handleConfirmCompleteRenewal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completingCase) return;
    if (!completionDateInput || !newExpiryInput) {
      setCompletionError('Please enter both completion date and new expiry date.');
      return;
    }
    try {
      db.completeRenewalCase(
        completingCase.id,
        {
          completionDate: completionDateInput,
          newExpiryDate: newExpiryInput,
          licenceNumber: completionLicenceInput.trim() || undefined,
          notes: completionNotesInput.trim() || undefined,
        },
        role
      );
      setCompletingCase(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setCompletionError(err instanceof Error ? err.message : 'Unable to complete renewal.');
    }
  };

  const activeCandidates = candidates.filter((c) => c.status === 'active').length;
  const todayAppointments = appointments
    .filter((a) => a.appointment_date === today && !a.deleted_at)
    .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const pendingPaymentsList = candidates.filter((c) => (c.stats?.balance || 0) > 0);
  const totalPendingBalance = pendingPaymentsList.reduce((sum, c) => sum + (c.stats?.balance || 0), 0);

  const thisMonthStr = today.substring(0, 7);
  const thisMonthPayments = payments.filter((p) => p.payment_date.startsWith(thisMonthStr));
  const thisMonthCollection = thisMonthPayments.reduce((sum, p) => (p.is_reversal ? sum - p.amount : sum + p.amount), 0);

  const thisMonthExpenses = expenses.filter((e) => e.expense_date.startsWith(thisMonthStr));
  const thisMonthTotalExpense = thisMonthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const thisMonthNet = thisMonthCollection - thisMonthTotalExpense;

  const upcomingTests = rtoList.filter((r) => r.test_date && r.test_date >= today);
  const tomorrowStr = addDaysYMD(today, 1);
  const testsTomorrow = rtoList.filter((r) => r.test_date === tomorrowStr);

  const instructorsAvailable = instructors.filter((i) => i.status === 'active').length;
  const vehiclesAvailable = vehicles.filter((v) => v.status === 'available').length;

  const financialHistory = db.getMonthlyFinancialHistory();
  const maxMonthlyVal = Math.max(...financialHistory.map((m) => Math.max(m.income, m.expense)), 10000);

  const dueFollowUps = notes.filter((n) => !n.is_done && n.follow_up_date && n.follow_up_date <= today);
  const newEnquiriesCount = enquiries.filter((e) => e.status === 'new').length;
  const contactedEnquiriesCount = enquiries.filter((e) => e.status === 'contacted').length;

  const expiringVehicles = vehicles.filter((v) => {
    const thirtyDaysLater = addDaysYMD(today, 30);
    return (
      (v.insurance_expiry && v.insurance_expiry <= thirtyDaysLater) ||
      (v.pollution_expiry && v.pollution_expiry <= thirtyDaysLater) ||
      (v.fitness_expiry && v.fitness_expiry <= thirtyDaysLater)
    );
  });

  const handleQuickStatus = (appId: string, status: 'completed' | 'absent') => {
    db.updateAppointmentStatus(appId, status, undefined, role);
    setRefreshKey((k) => k + 1);
  };

  // Group today's appointments by instructor
  const groupedSchedule = React.useMemo(() => {
    const groups = new Map<string, typeof todayAppointments>();
    todayAppointments.forEach((app) => {
      const list = groups.get(app.instructor_id) || [];
      list.push(app);
      groups.set(app.instructor_id, list);
    });
    return Array.from(groups.entries());
  }, [todayAppointments]);

  const nextLesson = todayAppointments.find((a) => a.status === 'booked') || todayAppointments[0];
  const nextCandidate = nextLesson ? candidates.find((c) => c.id === nextLesson.candidate_id) : null;
  const nextInstructor = nextLesson ? instructors.find((i) => i.id === nextLesson.instructor_id) : null;
  const nextVehicle = nextLesson ? vehicles.find((v) => v.id === nextLesson.vehicle_id) : null;

  const firstName = (user?.name || 'Kavya').split(' ')[0];
  const overdueRenewalsCount = dueRenewals.filter((r) => r.isOverdue).length;

  const formattedFullDate = new Date(`${today}T00:00:00`).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="flex flex-col gap-5">
      {/* Greeting Header (node 13:537) */}
      <div className="flex flex-col gap-1">
        <p className="text-[11px] font-bold tracking-[1.2px] uppercase text-[#042d65] dark:text-teal-300">
          GEM DRIVING SCHOOL  /  BALLARI
        </p>
        <h1 className="text-[28px] sm:text-[36px] font-bold leading-[1.2] text-[#071e40] dark:text-white">
          Good morning, {firstName}.
        </h1>
        <p className="text-[13px] text-[#435878] dark:text-slate-400">
          Here’s what’s moving at GEM today.
        </p>
      </div>

      {/* Top Financial Overview Cards (Admin Only, matching node 13:541) */}
      {isAdmin ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div
            onClick={() => navigate('/payments')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2] transition"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65] dark:text-teal-300">
              PAYMENTS RECEIVED
            </span>
            <span className="text-[26px] font-bold text-[#071e40] dark:text-white">
              {formatINR(thisMonthCollection)}
            </span>
            <span className="text-[13px] text-[#435878] dark:text-slate-400">This month</span>
          </div>

          <div
            onClick={() => navigate('/pending-balance')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2] transition"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65] dark:text-teal-300">
              PENDING BALANCE
            </span>
            <span className="text-[26px] font-bold text-[#071e40] dark:text-white">
              {formatINR(totalPendingBalance)}
            </span>
            <span className="text-[13px] text-[#435878] dark:text-slate-400">
              Across {pendingPaymentsList.length} candidates
            </span>
          </div>

          <div
            onClick={() => navigate('/expenses')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2] transition"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65] dark:text-teal-300">
              EXPENSES
            </span>
            <span className="text-[26px] font-bold text-[#071e40] dark:text-white">
              {formatINR(thisMonthTotalExpense)}
            </span>
            <span className="text-[13px] text-[#435878] dark:text-slate-400">This month</span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div
            onClick={() => navigate('/appointments')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2]"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65]">TODAY’S CLASSES</span>
            <span className="text-[24px] font-bold text-[#071e40] dark:text-white">{todayAppointments.length}</span>
          </div>
          <div
            onClick={() => navigate('/candidates')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2]"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65]">ACTIVE LEARNERS</span>
            <span className="text-[24px] font-bold text-[#071e40] dark:text-white">{activeCandidates}</span>
          </div>
          <div
            onClick={() => navigate('/instructors')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2]"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65]">INSTRUCTORS</span>
            <span className="text-[24px] font-bold text-[#071e40] dark:text-white">
              {instructorsAvailable} / {instructors.length}
            </span>
          </div>
          <div
            onClick={() => navigate('/vehicles')}
            className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 flex flex-col gap-1 cursor-pointer hover:border-[#b7cef2]"
          >
            <span className="text-[11px] font-bold uppercase text-[#042d65]">VEHICLES READY</span>
            <span className="text-[24px] font-bold text-[#071e40] dark:text-white">
              {vehiclesAvailable} / {vehicles.length}
            </span>
          </div>
        </div>
      )}

      {/* Main Two-Column Grid: Schedule Column + Action Rail (node 13:554) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left: Today's Schedule */}
        <div className="lg:col-span-8 flex flex-col gap-4">
          <div className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 flex flex-col gap-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-[20px] font-semibold text-[#071e40] dark:text-white">
                  Today’s Schedule
                </h2>
                <p className="text-[13px] text-[#435878] dark:text-slate-400">
                  {formattedFullDate} · Ballari
                </p>
              </div>
              <Button variant="primary" onClick={() => navigate('/appointments?action=book')}>
                + Book appointment
              </Button>
            </div>

            {groupedSchedule.length === 0 ? (
              <div className="py-10 text-center bg-[#f4f7fc] dark:bg-slate-800/40 rounded-[10px] border border-[#d5e1f0] dark:border-slate-800">
                <p className="text-[13px] font-medium text-[#435878]">
                  No classes scheduled for today.
                </p>
                <div className="mt-3">
                  <Button variant="outline" size="sm" onClick={() => navigate('/appointments?action=book')}>
                    Schedule a lesson
                  </Button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-5">
                {groupedSchedule.map(([instructorId, apps]) => {
                  const inst = instructors.find((i) => i.id === instructorId);
                  return (
                    <div key={instructorId} className="flex flex-col gap-1.5">
                      {/* Instructor Group Heading */}
                      <div className="flex items-center justify-between py-1">
                        <div className="flex items-center gap-2">
                          <Badge variant="teal" size="sm">
                            <Calendar className="w-3 h-3" />
                            Instructor
                          </Badge>
                          <span className="text-[14px] font-semibold text-[#071e40] dark:text-white">
                            {inst?.name || 'Instructor'}
                          </span>
                        </div>
                        <span className="text-[12px] font-medium text-[#435878]">
                          {apps.length} {apps.length === 1 ? 'lesson' : 'lessons'}
                        </span>
                      </div>

                      {/* Table Heading */}
                      <div className="hidden sm:grid sm:grid-cols-12 gap-2 items-center bg-[#f4f7fc] dark:bg-slate-800 px-3 py-2.5 rounded-[6px] text-[12px]">
                        <span className="col-span-2 text-[#042d65] font-medium">Time</span>
                        <span className="col-span-3 text-[#071e40] dark:text-white font-semibold">Candidate</span>
                        <span className="col-span-2 text-[#071e40] dark:text-slate-300">Lesson</span>
                        <span className="col-span-2 text-[#071e40] dark:text-slate-300">Vehicle</span>
                        <span className="col-span-3 text-right text-[11px] font-bold uppercase text-[#435878]">
                          STATUS / ACTION
                        </span>
                      </div>

                      {/* Rows */}
                      <div className="flex flex-col gap-1">
                        {apps.map((app) => {
                          const cand = candidates.find((c) => c.id === app.candidate_id);
                          const veh = vehicles.find((v) => v.id === app.vehicle_id);
                          const isUpNext = nextLesson?.id === app.id && app.status === 'booked';
                          const stats = cand?.stats;

                          return (
                            <div
                              key={app.id}
                              className={`grid grid-cols-1 sm:grid-cols-12 gap-2 items-center px-3 py-2.5 rounded-[6px] text-[12px] transition ${
                                isUpNext
                                  ? 'bg-[#f4f7fc] dark:bg-slate-800/80 border border-[#d5e1f0] dark:border-slate-700'
                                  : 'bg-white dark:bg-slate-900 hover:bg-[#f4f7fc]/60'
                              }`}
                            >
                              <div className="sm:col-span-2 font-medium text-[#042d65]">
                                {formatTime12(app.start_time)}
                              </div>

                              <div
                                onClick={() => cand && navigate(`/candidates/${cand.id}`)}
                                className="sm:col-span-3 font-semibold text-[#071e40] dark:text-white hover:text-[#042d65] cursor-pointer truncate"
                              >
                                {cand?.full_name || 'Candidate'}
                              </div>

                              <div className="sm:col-span-2 text-[#071e40] dark:text-slate-300">
                                {stats
                                  ? `Class ${Math.min(stats.classes_completed + 1, stats.total_classes)} / ${stats.total_classes}`
                                  : 'Session'}
                              </div>

                              <div className="sm:col-span-2 text-[#435878] dark:text-slate-400 truncate">
                                {veh ? veh.model : '—'}
                              </div>

                              <div className="sm:col-span-3 flex items-center justify-start sm:justify-end gap-1.5 flex-wrap">
                                {app.status === 'booked' ? (
                                  <>
                                    {isUpNext ? (
                                      <Badge variant="blue" size="sm">
                                        <Clock className="w-3 h-3" />
                                        Up next
                                      </Badge>
                                    ) : (
                                      <Badge variant="teal" size="sm">
                                        Scheduled
                                      </Badge>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handleQuickStatus(app.id, 'completed')}
                                      className="px-2 py-1 text-[11px] font-semibold rounded-[6px] bg-white border border-[#d5e1f0] text-[#042d65] hover:bg-[#dde9f8] cursor-pointer"
                                    >
                                      Done
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleQuickStatus(app.id, 'absent')}
                                      className="px-2 py-1 text-[11px] font-semibold rounded-[6px] bg-white border border-[#d5e1f0] text-[#9d3439] hover:bg-[#fde9e8] cursor-pointer"
                                    >
                                      Absent
                                    </button>
                                  </>
                                ) : (
                                  <Badge variant={getStatusBadgeVariant(app.status)} size="sm">
                                    {app.status === 'completed' ? (
                                      <CheckCircle2 className="w-3 h-3" />
                                    ) : null}
                                    {app.status === 'completed' ? 'Completed' : app.status}
                                  </Badge>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Operational Snapshot Row */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div
              onClick={() => navigate('/candidates')}
              className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 cursor-pointer hover:border-[#b7cef2]"
            >
              <div className="flex items-center justify-between text-[#042d65] mb-1">
                <span className="text-[11px] font-bold uppercase">Candidates</span>
                <Users className="w-4 h-4" />
              </div>
              <p className="text-[20px] font-bold text-[#071e40] dark:text-white">{candidates.length}</p>
              <p className="text-[11px] text-[#435878]">{activeCandidates} active</p>
            </div>

            <div
              onClick={() => navigate('/instructors')}
              className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 cursor-pointer hover:border-[#b7cef2]"
            >
              <div className="flex items-center justify-between text-[#042d65] mb-1">
                <span className="text-[11px] font-bold uppercase">Instructors</span>
                <GraduationCap className="w-4 h-4" />
              </div>
              <p className="text-[20px] font-bold text-[#071e40] dark:text-white">
                {instructorsAvailable}/{instructors.length}
              </p>
              <p className="text-[11px] text-[#435878]">On duty</p>
            </div>

            <div
              onClick={() => navigate('/vehicles')}
              className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 cursor-pointer hover:border-[#b7cef2]"
            >
              <div className="flex items-center justify-between text-[#042d65] mb-1">
                <span className="text-[11px] font-bold uppercase">Vehicles</span>
                <Car className="w-4 h-4" />
              </div>
              <p className="text-[20px] font-bold text-[#071e40] dark:text-white">
                {vehiclesAvailable}/{vehicles.length}
              </p>
              <p className="text-[11px] text-[#435878]">Available</p>
            </div>

            <div
              onClick={() => navigate('/driving-tests')}
              className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-4 cursor-pointer hover:border-[#b7cef2]"
            >
              <div className="flex items-center justify-between text-[#042d65] mb-1">
                <span className="text-[11px] font-bold uppercase">Driving Tests</span>
                <FileCheck2 className="w-4 h-4" />
              </div>
              <p className="text-[20px] font-bold text-[#071e40] dark:text-white">{upcomingTests.length}</p>
              <p className="text-[11px] text-[#435878]">
                {testsTomorrow.length > 0 ? `${testsTomorrow.length} tomorrow` : 'Upcoming'}
              </p>
            </div>
          </div>

          {/* Admin 6-Month Revenue Overview */}
          {isAdmin && (
            <div className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#071e40] dark:text-white">
                    Monthly Profit &amp; Loss
                  </h3>
                  <p className="text-[12px] text-[#435878]">Revenue vs expenses for the current month</p>
                </div>
                <Badge variant="teal" size="sm">Admin</Badge>
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 rounded-[8px] bg-[#f4f7fc] dark:bg-slate-800/60 text-center">
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#435878]">Revenue</span>
                  <div className="text-[14px] font-bold text-[#042d65] mt-0.5">{formatINR(thisMonthCollection)}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#435878]">Expenses</span>
                  <div className="text-[14px] font-bold text-[#9d3439] mt-0.5">{formatINR(thisMonthTotalExpense)}</div>
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#435878]">Net Margin</span>
                  <div className={`text-[14px] font-bold mt-0.5 ${thisMonthNet >= 0 ? 'text-[#071e40] dark:text-white' : 'text-[#9d3439]'}`}>
                    {formatINR(thisMonthNet)}
                  </div>
                </div>
              </div>

              <div className="flex items-end justify-between h-24 gap-2 pt-2 px-1">
                {financialHistory.map((m) => {
                  const heightPercent = Math.max(12, Math.min(100, Math.round((m.income / maxMonthlyVal) * 100)));
                  return (
                    <div key={m.monthKey} className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end">
                      <div
                        style={{ height: `${heightPercent}%` }}
                        title={`${m.label}: ${formatINR(m.income)}`}
                        className="w-full max-w-[32px] rounded-t-[6px] bg-[#042d65] hover:bg-[#032350] transition-all"
                      />
                      <span className="text-[10px] font-medium text-[#435878]">{m.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right Action Rail (node 13:673) */}
        <div className="lg:col-span-4 flex flex-col gap-3">
          {/* Up Next Card (node 13:674) */}
          <div className="bg-[#dde9f8] dark:bg-teal-950/50 border border-[#c6daf6] dark:border-teal-800 rounded-[12px] p-5 flex flex-col gap-2.5 items-start">
            <p className="text-[11px] font-bold uppercase text-[#042d65] dark:text-teal-300">
              {nextLesson ? `UP NEXT  /  ${formatTime12(nextLesson.start_time)}` : 'UP NEXT'}
            </p>
            {nextLesson ? (
              <>
                <p className="text-[22px] font-bold text-[#071e40] dark:text-white leading-tight">
                  {nextCandidate?.full_name || 'Scheduled Learner'}
                </p>
                <div className="text-[13px] text-[#435878] dark:text-slate-300 leading-[1.4]">
                  <p>
                    {nextInstructor?.name || 'Instructor'} · {nextVehicle?.model || 'Training Car'}
                  </p>
                  {nextCandidate?.stats && (
                    <p>
                      Class {Math.min(nextCandidate.stats.classes_completed + 1, nextCandidate.stats.total_classes)} of{' '}
                      {nextCandidate.stats.total_classes}
                    </p>
                  )}
                </div>
              </>
            ) : (
              <p className="text-[13px] text-[#435878] dark:text-slate-300">
                No upcoming lessons remaining for today.
              </p>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate('/appointments')}>
              View schedule
            </Button>
          </div>

          {/* Follow-ups Card (node 13:680) */}
          <div className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 flex flex-col gap-2.5 items-start">
            <h3 className="text-[20px] font-semibold text-[#071e40] dark:text-white">Follow-ups</h3>
            <p className="text-[13px] text-[#435878] dark:text-slate-400">
              {newEnquiriesCount} new training {newEnquiriesCount === 1 ? 'enquiry' : 'enquiries'}
            </p>
            <p className="text-[13px] text-[#435878] dark:text-slate-400">
              {contactedEnquiriesCount} {contactedEnquiriesCount === 1 ? 'enquiry' : 'enquiries'} awaiting a callback
            </p>
            {dueFollowUps.length > 0 && (
              <Badge variant="yellow" size="sm">
                <FileText className="w-3 h-3" />
                {dueFollowUps.length} candidate follow-ups due
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate('/enquiries')}>
              Open enquiries
            </Button>
          </div>

          {/* Licence Renewals Card (node 13:686) */}
          <div className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 flex flex-col gap-2.5 items-start">
            <h3 className="text-[20px] font-semibold text-[#071e40] dark:text-white">Licence renewals</h3>
            <Badge variant="teal" size="sm">
              <Calendar className="w-3 h-3" />
              {dueRenewals.length} due within 30 days
            </Badge>
            {overdueRenewalsCount > 0 && (
              <Badge variant="yellow" size="sm">
                <AlertCircle className="w-3 h-3" />
                {overdueRenewalsCount} overdue
              </Badge>
            )}
            <Button variant="outline" size="sm" onClick={() => navigate('/renewals')}>
              Review renewals
            </Button>
          </div>

          {/* Alerts if any vehicle docs are expiring */}
          {expiringVehicles.length > 0 && (
            <div className="bg-[#fff0db] border border-[#f4d7ac] rounded-[12px] p-4 flex flex-col gap-2 items-start text-[#8a4117]">
              <div className="flex items-center gap-2 text-[13px] font-semibold">
                <Car className="w-4 h-4" />
                <span>{expiringVehicles.length} vehicle document(s) expiring soon</span>
              </div>
              <button
                type="button"
                onClick={() => navigate('/vehicles')}
                className="text-[12px] font-semibold underline cursor-pointer"
              >
                Open Vehicles →
              </button>
            </div>
          )}

          {/* Admin-only Renewals Quick Triage */}
          {isAdmin && (dueRenewals.length > 0 || unknownRenewals.length > 0) && (
            <div
              id="renewals-due"
              className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <RefreshCw className="w-4 h-4 text-[#042d65]" />
                  <h3 className="text-[15px] font-semibold text-[#071e40] dark:text-white">Renewals Triage</h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/renewals')}
                  className="text-[12px] font-semibold text-[#042d65] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  All <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1 bg-[#f4f7fc] p-1 rounded-[8px] border border-[#d5e1f0] text-[11px] font-semibold">
                <button
                  type="button"
                  onClick={() => setRenewalTab('due')}
                  className={`flex-1 py-1.5 px-2 rounded-[6px] transition cursor-pointer ${
                    renewalTab === 'due' ? 'bg-white text-[#071e40] border border-[#d5e1f0]' : 'text-[#435878]'
                  }`}
                >
                  Due ({dueRenewals.length})
                </button>
                <button
                  type="button"
                  onClick={() => setRenewalTab('unknown')}
                  className={`flex-1 py-1.5 px-2 rounded-[6px] transition cursor-pointer ${
                    renewalTab === 'unknown' ? 'bg-white text-[#071e40] border border-[#d5e1f0]' : 'text-[#435878]'
                  }`}
                >
                  Unknown ({unknownRenewals.length})
                </button>
              </div>

              <div className="space-y-2 max-h-64 overflow-y-auto">
                {(renewalTab === 'due' ? dueRenewals : unknownRenewals).map((rc) => {
                  const dueMeta =
                    'daysRemaining' in rc && typeof rc.daysRemaining === 'number'
                      ? { daysRemaining: rc.daysRemaining, isOverdue: Boolean((rc as { isOverdue?: boolean }).isOverdue) }
                      : null;
                  return (
                  <div
                    key={rc.id}
                    className="p-3 rounded-[8px] border border-[#d5e1f0] bg-[#f4f7fc]/70 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[12px] font-semibold text-[#071e40] truncate">{rc.full_name}</p>
                        <p className="text-[11px] text-[#435878]">
                          {formatPhone(rc.phone)} ·{' '}
                          {rc.licence_expiry_date ? formatDate(rc.licence_expiry_date) : 'Expiry unknown'}
                        </p>
                      </div>
                      <Badge variant={dueMeta?.isOverdue ? 'red' : renewalTab === 'due' ? 'yellow' : 'blue'} size="sm">
                        {dueMeta
                          ? dueMeta.isOverdue
                            ? `${Math.abs(dueMeta.daysRemaining)}d overdue`
                            : `${dueMeta.daysRemaining}d left`
                          : 'Unknown'}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-end gap-1.5">
                      <a
                        href={getWhatsAppUrl(
                          rc.phone,
                          `Hi ${rc.full_name}, your driving licence expiry is ${rc.licence_expiry_date || 'upcoming'}. Reply to schedule your renewal with GEM Driving School.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-2.5 py-1 text-[11px] font-semibold rounded-[6px] bg-white border border-[#d5e1f0] text-[#042d65] hover:bg-[#dde9f8]"
                      >
                        WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => handleOpenCompleteRenewal(rc)}
                        className="px-2.5 py-1 text-[11px] font-semibold rounded-[6px] bg-[#042d65] text-white hover:bg-[#032350] cursor-pointer"
                      >
                        Complete
                      </button>
                    </div>
                  </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Admin-only Website Offers Quick Toggle */}
          {isAdmin && (
            <div
              id="offers-control"
              className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#042d65] dark:text-teal-300" />
                  <h3 className="text-[15px] font-semibold text-[#071e40] dark:text-white">Website Offers</h3>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/settings?tab=offers')}
                  className="text-[12px] font-semibold text-[#042d65] dark:text-teal-300 hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-[8px] bg-[#f4f7fc] dark:bg-slate-800 border border-[#d5e1f0] dark:border-slate-700">
                <span className="text-[12px] font-semibold text-[#071e40] dark:text-slate-100">Show Offers Section</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={isOffersSectionEnabled}
                  onClick={handleToggleOffersSection}
                  className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                    isOffersSectionEnabled ? 'bg-[#042d65]' : 'bg-[#d5e1f0]'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                      isOffersSectionEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {offerToggleError && (
                <div className="p-2.5 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[11px] font-medium text-[#9d3439]">
                  {offerToggleError}
                </div>
              )}

              <div className="space-y-1.5">
                {adminOffers.map((offer) => {
                  const isLive = offer.status === 'published';
                  return (
                    <div
                      key={offer.id}
                      className="flex items-center justify-between gap-2 p-2 rounded-[8px] border border-[#d5e1f0] dark:border-slate-800"
                    >
                      <div className="min-w-0">
                        <p className="text-[12px] font-medium text-[#071e40] dark:text-slate-100 truncate">{offer.title}</p>
                        <p className="text-[10px] text-[#435878] dark:text-slate-400">
                          {isLive ? 'Published' : 'Draft'} · {offer.badge}
                        </p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isLive}
                        aria-label={`Toggle ${offer.title}`}
                        onClick={() => handleToggleSingleOfferStatus(offer)}
                        className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                          isLive ? 'bg-[#042d65]' : 'bg-[#d5e1f0]'
                        }`}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                            isLive ? 'translate-x-4' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Complete Licence Renewal Modal */}
      <Modal
        isOpen={Boolean(completingCase)}
        onClose={() => setCompletingCase(null)}
        title="Complete Licence Renewal"
        description={
          completingCase
            ? `${completingCase.full_name} · Saving the new expiry date schedules the next 30-day reminder.`
            : ''
        }
      >
        {completingCase && (
          <form onSubmit={handleConfirmCompleteRenewal} className="space-y-4">
            {completionError && (
              <div className="p-3 rounded-[8px] bg-[#fde9e8] text-[#9d3439] border border-[#f4c7c5] text-[12px] font-medium">
                {completionError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
                  Completion Date *
                </label>
                <input
                  type="date"
                  required
                  value={completionDateInput}
                  onChange={(e) => setCompletionDateInput(e.target.value)}
                  className="dd-input w-full px-3"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
                  New Licence Expiry Date *
                </label>
                <input
                  type="date"
                  required
                  value={newExpiryInput}
                  onChange={(e) => setNewExpiryInput(e.target.value)}
                  className="dd-input w-full px-3"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
                Licence Number (Optional)
              </label>
              <input
                type="text"
                placeholder="DL-1420110012345"
                value={completionLicenceInput}
                onChange={(e) => setCompletionLicenceInput(e.target.value)}
                className="dd-input w-full px-3"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
                Completion Notes
              </label>
              <textarea
                rows={2}
                placeholder="RTO receipt / renewal notes..."
                value={completionNotesInput}
                onChange={(e) => setCompletionNotesInput(e.target.value)}
                className="dd-input w-full px-3 py-2"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setCompletingCase(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save &amp; Schedule Next Reminder
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
