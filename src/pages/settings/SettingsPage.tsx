import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Package as PackageIcon,
  Building,
  Sliders,
  Users,
  History,
  RotateCcw,
  Plus,
  Edit2,
  Check,
  AlertTriangle,
  Save,
  ShieldAlert,
  Database,
  Trash2,
  Globe,
  ExternalLink,
  Eye,
  Sparkles,
  Tag,
  Video,
  ArrowUp,
  ArrowDown,
  Upload,
  KeyRound,
} from 'lucide-react';
import { db } from '../../lib/storage';
import type { Package, SchoolSettings, ActivityLogItem, LandingPageConfig, LandingOfferConfig, SchoolVideoItem } from '../../types';
import { DEFAULT_LANDING_CONFIG, DEFAULT_OFFERS } from '../../data/landingData';
import { VideoPoster } from '../../components/landing/VideoPoster';
import { formatINR, formatDateTime, getTodayIST } from '../../lib/formatters';
import { Modal } from '../../components/common/Modal';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { ChangePasswordModal } from '../../components/common/ChangePasswordModal';
import { Badge } from '../../components/common/Badge';
import { useAuth } from '../../context/AuthContext';
import { exportToJSON } from '../../lib/exportUtils';

export const SettingsPage: React.FC = () => {
  const { user, isAdmin, role } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedTab = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState<'packages' | 'offers' | 'videos' | 'profile' | 'rules' | 'staff' | 'logs' | 'landing'>(() => {
    if (requestedTab === 'offers' || requestedTab === 'videos' || requestedTab === 'landing' || requestedTab === 'profile' || requestedTab === 'rules' || requestedTab === 'staff' || requestedTab === 'logs') {
      return requestedTab;
    }
    return 'packages';
  });

  useEffect(() => {
    if (requestedTab === 'offers' || requestedTab === 'videos' || requestedTab === 'landing' || requestedTab === 'packages' || requestedTab === 'profile' || requestedTab === 'rules' || requestedTab === 'staff' || requestedTab === 'logs') {
      setActiveTab(requestedTab);
    }
  }, [requestedTab]);

  const handleSelectTab = (tab: 'packages' | 'offers' | 'videos' | 'profile' | 'rules' | 'staff' | 'logs' | 'landing') => {
    setActiveTab(tab);
    setSearchParams(tab === 'packages' ? {} : { tab });
  };

  const [packages, setPackages] = useState<Package[]>(() => db.getPackages());
  const [settings, setSettings] = useState<SchoolSettings>(() => db.getSettings());
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(() => db.getActivityLogs());
  const [landingConfig, setLandingConfig] = useState<LandingPageConfig>(() => db.getLandingConfig());
  const [offers, setOffers] = useState<LandingOfferConfig[]>(() => db.getOffers());
  const [offerError, setOfferError] = useState('');
  const [videos, setVideos] = useState<SchoolVideoItem[]>(() => db.getVideos(false));
  const [isReorderingVideos, setIsReorderingVideos] = useState(false);
  const [editingVideo, setEditingVideo] = useState<SchoolVideoItem | null>(null);
  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [videoForm, setVideoForm] = useState({
    title: '',
    duration: '0:55',
    orientation: 'portrait' as 'portrait' | 'landscape',
    status: 'published' as 'published' | 'draft',
    featuredOnHomepage: false,
    videoUrl: '',
    posterUrl: '',
    description: '',
  });
  const [videoError, setVideoError] = useState('');
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [isUploadingPoster, setIsUploadingPoster] = useState(false);
  const [uploadStatusMsg, setUploadStatusMsg] = useState('');

  // Package Modal State
  const [isPkgModalOpen, setIsPkgModalOpen] = useState(false);
  const [editingPkg, setEditingPkg] = useState<Package | null>(null);
  const [pkgForm, setPkgForm] = useState({
    name: '',
    vehicle_type: 'car' as 'car' | 'bike',
    total_classes: 20,
    fee: 8000,
    validity_days: 60,
    description: '',
  });

  // Settings Feedback
  const [saveMessage, setSaveMessage] = useState('');

  // Reset Demo Data confirmation
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    const handleSync = () => {
      setPackages(db.getPackages());
      setSettings(db.getSettings());
      setActivityLogs(db.getActivityLogs());
      setLandingConfig(db.getLandingConfig());
      setOffers(db.getOffers());
      setVideos(db.getVideos(false));
    };
    window.addEventListener('storage', handleSync);
    window.addEventListener('drivedesk_sync_complete', handleSync);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('drivedesk_sync_complete', handleSync);
    };
  }, []);

  // If not admin, block access
  if (!isAdmin) {
    return (
      <div className="p-8 max-w-xl mx-auto text-center bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm mt-8">
        <ShieldAlert className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Admin Access Restricted</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
          Settings, financial configurations, and package rates are restricted to driving school Admins.
          You are currently logged in with the <strong>Staff (Receptionist)</strong> role.
        </p>
      </div>
    );
  }

  const handleOpenAddPkg = () => {
    setEditingPkg(null);
    setPkgForm({
      name: '',
      vehicle_type: 'car',
      total_classes: 15,
      fee: 7000,
      validity_days: 60,
      description: '',
    });
    setIsPkgModalOpen(true);
  };

  const handleOpenEditPkg = (pkg: Package) => {
    setEditingPkg(pkg);
    setPkgForm({
      name: pkg.name,
      vehicle_type: pkg.vehicle_type,
      total_classes: pkg.total_classes,
      fee: pkg.fee,
      validity_days: pkg.validity_days || 60,
      description: pkg.description || '',
    });
    setIsPkgModalOpen(true);
  };

  const handleSavePkg = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPkg) {
      db.updatePackage(editingPkg.id, {
        name: pkgForm.name,
        vehicle_type: pkgForm.vehicle_type,
        total_classes: Number(pkgForm.total_classes),
        fee: Number(pkgForm.fee),
        validity_days: pkgForm.validity_days ? Number(pkgForm.validity_days) : null,
        description: pkgForm.description,
      });
    } else {
      db.createPackage({
        name: pkgForm.name,
        vehicle_type: pkgForm.vehicle_type,
        total_classes: Number(pkgForm.total_classes),
        fee: Number(pkgForm.fee),
        validity_days: pkgForm.validity_days ? Number(pkgForm.validity_days) : null,
        description: pkgForm.description,
        is_active: true,
      });
    }
    setPackages(db.getPackages());
    setActivityLogs(db.getActivityLogs());
    setIsPkgModalOpen(false);
  };

  const handleTogglePkgActive = (pkg: Package) => {
    db.updatePackage(pkg.id, { is_active: !pkg.is_active });
    setPackages(db.getPackages());
  };

  const handleDeletePackage = (pkg: Package) => {
    setConfirmAction({
      title: 'Delete Package',
      message: `Are you sure you want to permanently delete package "${pkg.name}"?`,
      confirmLabel: 'Delete Package',
      onConfirm: () => {
        try {
          db.deletePackage(pkg.id, role);
          setPackages(db.getPackages());
          setActivityLogs(db.getActivityLogs());
        } catch (err) {
          setSaveMessage(err instanceof Error ? err.message : 'Unable to delete package.');
        }
      },
    });
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    db.updateSettings(settings);
    setSaveMessage('Settings updated successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleSaveLandingConfig = (e: React.FormEvent) => {
    e.preventDefault();
    const saved = db.saveLandingConfig(landingConfig, role);
    setLandingConfig(saved);
    setSaveMessage('Landing page configuration updated and synced to the public website.');
    setTimeout(() => setSaveMessage(''), 3500);
  };

  const handleToggleSection = (sectionKey: keyof LandingPageConfig['sections']) => {
    const updated: LandingPageConfig = {
      ...landingConfig,
      sections: {
        ...landingConfig.sections,
        [sectionKey]: !landingConfig.sections[sectionKey],
      },
    };
    const saved = db.saveLandingConfig(updated, role);
    setLandingConfig(saved);
    setSaveMessage(`Section "${sectionKey}" toggled ${updated.sections[sectionKey] ? 'ON (Visible)' : 'OFF (Hidden)'}.`);
    setTimeout(() => setSaveMessage(''), 2500);
  };

  const handleResetLandingToDefault = () => {
    setConfirmAction({
      title: 'Reset Landing Page & Offers',
      message: 'Reset all landing page sections, copy, offers, and contact info to default?',
      confirmLabel: 'Reset to Default',
      onConfirm: () => {
        const saved = db.saveLandingConfig(DEFAULT_LANDING_CONFIG, role);
        setLandingConfig(saved);
        db.saveOffers(DEFAULT_OFFERS, role);
        setOffers(db.getOffers());
        setOfferError('');
        setSaveMessage('Landing page and offers reset to clean default config.');
        setTimeout(() => setSaveMessage(''), 3000);
      },
    });
  };

  const handleClearData = async () => {
    setIsResetConfirmOpen(false);
    setSaveMessage('Purging operational test data from cloud and local cache...');
    try {
      await db.clearAllDataAsync(role);
      setPackages(db.getPackages());
      setSettings(db.getSettings());
      setActivityLogs(db.getActivityLogs());
      setLandingConfig(db.getLandingConfig());
      setOffers(db.getOffers());
      setSaveMessage('Operational records cleared while preserving packages, offers & settings.');
      setTimeout(() => setSaveMessage(''), 4000);
    } catch (err) {
      setSaveMessage(err instanceof Error ? err.message : 'Failed to clear operational data.');
    }
  };

  const handleLoadDemoData = () => {
    db.loadDemoData();
    setPackages(db.getPackages());
    setSettings(db.getSettings());
    setActivityLogs(db.getActivityLogs());
    setLandingConfig(db.getLandingConfig());
    setOffers(db.getOffers());
    setSaveMessage('Rich realistic demo records loaded for submission & preview.');
    setTimeout(() => setSaveMessage(''), 4000);
  };

  const renderOffersCmsPanel = (headingLabel: string) => (
    <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Tag className="w-4 h-4 text-teal-600" />
            <span>{headingLabel}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Only <strong>Published</strong> offers are visible on the public landing page and valid in campaign links. Draft offers stay private and existing student agreements retain their snapshot terms.
          </p>
        </div>
        <Badge variant="teal" size="sm">
          {offers.filter((o) => o.status === 'published').length} Published / {offers.length} Total
        </Badge>
      </div>

      {offerError && (
        <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
          <span>{offerError}</span>
          <button
            type="button"
            onClick={() => setOfferError('')}
            className="text-rose-500 hover:underline text-[11px] font-bold"
          >
            Dismiss
          </button>
        </div>
      )}

      <div className="space-y-4">
        {offers.map((offer) => {
          const isPublished = offer.status === 'published';
          const updateLocalOfferField = (patch: Partial<LandingOfferConfig>) => {
            setOffers((prev) =>
              prev.map((item) => (item.id === offer.id ? { ...item, ...patch } : item))
            );
          };
          const handleSaveSingleOffer = (targetStatus?: 'draft' | 'published') => {
            setOfferError('');
            try {
              const saved = db.updateOffer(
                offer.id,
                {
                  ...offer,
                  status: targetStatus ?? offer.status,
                },
                role
              );
              setOffers(db.getOffers());
              setLandingConfig(db.getLandingConfig());
              setSaveMessage(
                `Offer "${saved.title}" saved (${saved.status === 'published' ? 'Published live' : 'Saved as Draft'}).`
              );
              setTimeout(() => setSaveMessage(''), 3000);
            } catch (err) {
              setOfferError(err instanceof Error ? err.message : 'Unable to save offer.');
            }
          };
          const toggleOfferPkg = (pkgId: string) => {
            const current = offer.applicable_package_ids || [];
            const next = current.includes(pkgId)
              ? current.filter((id) => id !== pkgId)
              : [...current, pkgId];
            updateLocalOfferField({ applicable_package_ids: next });
          };

          return (
            <div
              key={offer.id}
              className={`p-4 sm:p-5 rounded-2xl border space-y-4 transition ${
                isPublished
                  ? 'border-teal-200 dark:border-teal-800/80 bg-teal-50/20 dark:bg-teal-950/10'
                  : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="font-bold text-sm text-slate-900 dark:text-white">
                    {offer.title}
                  </span>
                  <Badge variant={isPublished ? 'green' : 'grey'} size="sm">
                    {isPublished ? 'Published (Public)' : 'Draft (Private)'}
                  </Badge>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                    ?offer={offer.slug}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                      {isPublished ? 'Live' : 'Draft'}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={isPublished}
                      aria-label={`Toggle ${offer.title}`}
                      onClick={() => handleSaveSingleOffer(isPublished ? 'draft' : 'published')}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        isPublished ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                          isPublished ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </label>
                  <button
                    type="button"
                    onClick={() => handleSaveSingleOffer()}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Offer</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Offer Title
                  </label>
                  <input
                    type="text"
                    value={offer.title}
                    onChange={(e) => updateLocalOfferField({ title: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Badge Label
                  </label>
                  <input
                    type="text"
                    value={offer.badge}
                    onChange={(e) => updateLocalOfferField({ badge: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                {offer.benefit_type === 'percentage_discount' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Discount Percentage (%)
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      value={offer.discount_percent ?? 0}
                      onChange={(e) =>
                        updateLocalOfferField({ discount_percent: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}
                {offer.benefit_type === 'fixed_discount' && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Fixed Discount per Learner (₹) *Required to publish
                    </label>
                    <input
                      type="number"
                      min={0}
                      step={50}
                      value={offer.discount_amount ?? 0}
                      onChange={(e) =>
                        updateLocalOfferField({ discount_amount: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                    />
                  </div>
                )}
                {(offer.benefit_type === 'installment_plan' ||
                  offer.benefit_type === 'schedule_change' ||
                  offer.benefit_type === 'route_practice') && (
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                      Benefit Type
                    </label>
                    <div className="px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 font-semibold">
                      {offer.benefit_type === 'installment_plan'
                        ? '50% Start + 50% Mid-Course (No Fee Change)'
                        : offer.benefit_type === 'schedule_change'
                          ? 'One-Time Lesson Reschedule (≥24h Notice)'
                          : 'Everyday Route Practice (Regular Duration)'}
                    </div>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Public Wording / Description
                  </label>
                  <textarea
                    rows={2}
                    value={offer.description}
                    onChange={(e) => updateLocalOfferField({ description: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Eligibility Rules
                  </label>
                  <textarea
                    rows={2}
                    value={offer.eligibility}
                    onChange={(e) => updateLocalOfferField({ eligibility: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                    Snapshot Terms Summary
                  </label>
                  <textarea
                    rows={2}
                    value={offer.terms}
                    onChange={(e) => updateLocalOfferField({ terms: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                    Applicable Packages ({offer.applicable_package_ids.length === 0 ? 'All Active Packages' : `${offer.applicable_package_ids.length} selected`})
                  </span>
                  {offer.applicable_package_ids.length > 0 && (
                    <button
                      type="button"
                      onClick={() => updateLocalOfferField({ applicable_package_ids: [] })}
                      className="text-[11px] font-semibold text-teal-600 hover:underline cursor-pointer"
                    >
                      Reset to All Packages
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  {packages.filter((p) => p.is_active).map((pkg) => {
                    const checked =
                      offer.applicable_package_ids.length === 0 ||
                      offer.applicable_package_ids.includes(pkg.id);
                    return (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => toggleOfferPkg(pkg.id)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                          offer.applicable_package_ids.includes(pkg.id)
                            ? 'bg-teal-600 text-white border-teal-600'
                            : offer.applicable_package_ids.length === 0
                              ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-teal-200 dark:border-teal-800'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {checked ? '✓ ' : ''}{pkg.name} ({formatINR(pkg.fee)})
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Settings & Packages
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Configure driving packages, school profile, business cancellation rules, and staff roles
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          <button
            onClick={() => {
              const todayStr = getTodayIST();
              const backup = {
                exportTimestamp: new Date().toISOString(),
                school: db.getSettings(),
                candidates: db.getCandidates(true),
                enrollments: db.getEnrollments(),
                packages: db.getPackages(true),
                instructors: db.getInstructors(),
                vehicles: db.getVehicles(),
                appointments: db.getAppointments(),
                payments: db.getPayments(),
                expenses: db.getExpenses(),
                rto: db.getRTORecords(),
                renewalCases: db.getRenewalCases(),
                offers: db.getOffers(),
                activityLog: db.getActivityLogs(),
              };
              exportToJSON(`GymDrivingSchool_Full_Backup_${todayStr}.json`, backup);
            }}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 transition cursor-pointer shadow-xs"
          >
            <Database className="w-3.5 h-3.5 text-teal-600" />
            <span>Export Backup</span>
          </button>

          <button
            onClick={handleLoadDemoData}
            title="Load sample records for preview or testing"
            className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Load Demo Data</span>
          </button>

          <button
            onClick={() => setIsResetConfirmOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition cursor-pointer"
          >
            <span>Clear All Data</span>
          </button>
        </div>
      </div>

      {saveMessage && (
        <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold rounded-xl flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{saveMessage}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto">
        <button
          onClick={() => handleSelectTab('packages')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'packages'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <PackageIcon className="w-4 h-4" />
          <span>Driving Packages ({packages.length})</span>
        </button>

        <button
          onClick={() => handleSelectTab('offers')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'offers'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Tag className="w-4 h-4" />
          <span>Special Offers ({offers.filter((o) => o.status === 'published').length}/{offers.length})</span>
        </button>

        <button
          onClick={() => handleSelectTab('videos')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'videos'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Video className="w-4 h-4" />
          <span>Video Gallery ({videos.filter((v) => v.status === 'published').length}/{videos.length})</span>
        </button>

        <button
          onClick={() => handleSelectTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Building className="w-4 h-4" />
          <span>School Profile & Receipt</span>
        </button>

        <button
          onClick={() => handleSelectTab('rules')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'rules'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Sliders className="w-4 h-4" />
          <span>Business Rules</span>
        </button>

        <button
          onClick={() => handleSelectTab('staff')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'staff'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Staff & User Roles</span>
        </button>

        <button
          onClick={() => handleSelectTab('logs')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'logs'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <History className="w-4 h-4" />
          <span>Activity Log</span>
        </button>

        <button
          onClick={() => handleSelectTab('landing')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition whitespace-nowrap ${
            activeTab === 'landing'
              ? 'bg-teal-600 text-white shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>Landing Page (CMS)</span>
        </button>
      </div>

      {/* TAB CONTENT: PACKAGES */}
      {activeTab === 'packages' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-gradient-to-r from-teal-50 to-blue-50 dark:from-teal-950/40 dark:to-blue-950/40 p-4 rounded-2xl border border-teal-200 dark:border-teal-800">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-teal-800 dark:text-teal-300">
                  Live Showcase Sync Active
                </h3>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                Packages configured here automatically sync to your public showcase website (Courses cards & Contact enquiry form) in real-time.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <a
                href="/landing#courses"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 text-slate-700 dark:text-slate-200 transition"
              >
                <ExternalLink className="w-3.5 h-3.5 text-teal-600" />
                <span>View on Website</span>
              </a>
              <button
                onClick={handleOpenAddPkg}
                className="flex items-center gap-1.5 px-3 py-2 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold shadow-xs transition"
              >
                <Plus className="w-4 h-4" />
                <span>Add Package</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {packages.map((pkg) => (
              <div
                key={pkg.id}
                className={`p-5 rounded-2xl border transition bg-white dark:bg-slate-900 ${
                  pkg.is_active
                    ? 'border-slate-200 dark:border-slate-800 shadow-xs'
                    : 'border-slate-200/50 dark:border-slate-800/50 opacity-60'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white">
                        {pkg.name}
                      </h3>
                      <Badge variant={pkg.vehicle_type === 'car' ? 'teal' : 'purple'} size="sm">
                        {pkg.vehicle_type}
                      </Badge>
                      {!pkg.is_active && <Badge variant="grey" size="sm">Inactive</Badge>}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                      {pkg.description || 'No description provided'}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-lg font-black text-slate-900 dark:text-white">
                      {formatINR(pkg.fee)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {pkg.total_classes} classes (30 min)
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Validity: {pkg.validity_days ? `${pkg.validity_days} days` : 'Unlimited'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleTogglePkgActive(pkg)}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-semibold border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50"
                    >
                      {pkg.is_active ? 'Deactivate' : 'Activate'}
                    </button>
                    <button
                      onClick={() => handleOpenEditPkg(pkg)}
                      className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200"
                    >
                      <Edit2 className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => handleDeletePackage(pkg)}
                      className="flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-semibold border border-rose-200 dark:border-rose-900/60 bg-rose-50 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-900/50 transition cursor-pointer"
                      title="Delete Package"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: SCHOOL PROFILE */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4 max-w-2xl">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-2">School Contact & Receipt Details</h2>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Driving School Name *
            </label>
            <input
              type="text"
              required
              value={settings.school_name}
              onChange={(e) => setSettings({ ...settings, school_name: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Address *
            </label>
            <textarea
              rows={2}
              required
              value={settings.address}
              onChange={(e) => setSettings({ ...settings, address: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Official Phone Number *
              </label>
              <input
                type="text"
                required
                value={settings.phone}
                onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                GST Number (Optional)
              </label>
              <input
                type="text"
                value={settings.gst_number || ''}
                onChange={(e) => setSettings({ ...settings, gst_number: e.target.value })}
                className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Receipt Footer Note (Printed on candidate payment receipts)
            </label>
            <textarea
              rows={2}
              value={settings.receipt_footer_text}
              onChange={(e) => setSettings({ ...settings, receipt_footer_text: e.target.value })}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
          >
            <Save className="w-4 h-4" />
            <span>Save School Profile</span>
          </button>
        </form>
      )}

      {/* TAB CONTENT: BUSINESS RULES */}
      {activeTab === 'rules' && (
        <form onSubmit={handleSaveSettings} className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-6 max-w-2xl">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Class & Cancellation Policies</h2>

          <div className="flex items-start justify-between gap-4 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-700">
            <div>
              <div className="font-bold text-sm text-slate-900 dark:text-white">
                Absent Consumes a Class
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                When turned ON, marking an appointment as "Absent" automatically counts toward the candidate's total used classes.
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.absent_consumes_class}
                onChange={(e) => setSettings({ ...settings, absent_consumes_class: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer dark:bg-slate-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-600"></div>
            </label>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Cancellation / Reschedule Cutoff Hours
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                max={48}
                value={settings.cancellation_cutoff_hours}
                onChange={(e) => setSettings({ ...settings, cancellation_cutoff_hours: Number(e.target.value) })}
                className="w-24 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-xs text-slate-500">hours before class (Warns receptionist if cancelled within cutoff)</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Default Package Validity Period
            </label>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={15}
                max={365}
                value={settings.default_package_validity_days || 90}
                onChange={(e) => setSettings({ ...settings, default_package_validity_days: Number(e.target.value) })}
                className="w-24 px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
              <span className="text-xs text-slate-500">days from enrollment start date</span>
            </div>
          </div>

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
          >
            <Save className="w-4 h-4" />
            <span>Update Business Rules</span>
          </button>
        </form>
      )}

      {/* TAB CONTENT: STAFF & ROLES */}
      {activeTab === 'staff' && (
        <div className="space-y-6 max-w-2xl">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">Team Roles & Access Control</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Roles are stored strictly in the separate <code className="text-teal-600">user_roles</code> table (never on the profile). Authenticated users with the 'staff' role can book classes, manage candidates, and collect payments, but cannot view Expenses, Reports, or modify Packages.
            </p>

            <div className="divide-y divide-slate-100 dark:divide-slate-800 pt-2">
              <div className="py-3 flex items-center justify-between">
                <div>
                  <div className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{user?.name || 'Administrator'}</span>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-teal-100 text-teal-800 dark:bg-teal-950 dark:text-teal-300 font-semibold">You</span>
                  </div>
                  <div className="text-xs text-slate-400">{user?.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsChangePasswordOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border border-[#d5e1f0] dark:border-slate-700 bg-[#f4f7fc] dark:bg-slate-800 text-[#042d65] dark:text-teal-300 text-[12px] font-semibold hover:bg-[#dde9f8] dark:hover:bg-slate-700 transition cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Change Password</span>
                  </button>
                  <Badge variant="teal">{user?.role?.toUpperCase() || 'ADMIN'}</Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Plus className="w-4 h-4 text-teal-600" />
              <span>Create New Staff Account (Reception Desk)</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Admins can register new receptionist staff accounts in Supabase. Staff can manage morning bookings and candidate admissions without seeing expenses or reports.
            </p>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 space-y-2">
              <div className="font-semibold text-slate-800 dark:text-slate-200">How to add staff members:</div>
              <ul className="list-disc list-inside space-y-1 text-slate-500 dark:text-slate-400">
                <li>Tell your receptionist to register directly on the <strong>Create Account</strong> tab at the <a href="/login" className="text-teal-600 underline">Login Portal</a> with role <strong>Staff</strong>.</li>
                <li>Or invite them by email directly from your <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-teal-600 underline">Supabase Authentication Dashboard</a>.</li>
                <li>Their permissions will automatically restrict them from Expenses, Reports, and Settings.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: DEDICATED SPECIAL OFFERS QUICK TOGGLE & EDITOR */}
      {activeTab === 'offers' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Tag className="w-5 h-5 text-teal-600" />
                <span>Special Offers Toggle &amp; Editor</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Control whether the Offers section appears on the website and toggle individual offers Live or Draft.
              </p>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Public Offers Section: {landingConfig.sections.offers !== false ? 'ON' : 'OFF'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={landingConfig.sections.offers !== false}
                onClick={() => handleToggleSection('offers')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  landingConfig.sections.offers !== false ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    landingConfig.sections.offers !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {offerError && (
            <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center justify-between gap-2">
              <span>{offerError}</span>
              <button
                type="button"
                onClick={() => setOfferError('')}
                className="text-rose-500 hover:underline text-[11px] font-bold"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            {offers.map((offer) => {
              const isPublished = offer.status === 'published';
              const updateLocalOfferField = (patch: Partial<LandingOfferConfig>) => {
                setOffers((prev) =>
                  prev.map((item) => (item.id === offer.id ? { ...item, ...patch } : item))
                );
              };
              const handleSaveSingleOffer = (targetStatus?: 'draft' | 'published') => {
                setOfferError('');
                try {
                  const saved = db.updateOffer(
                    offer.id,
                    {
                      ...offer,
                      status: targetStatus ?? offer.status,
                    },
                    role
                  );
                  setOffers(db.getOffers());
                  setLandingConfig(db.getLandingConfig());
                  setSaveMessage(
                    `Offer "${saved.title}" saved (${saved.status === 'published' ? 'Published live' : 'Saved as Draft'}).`
                  );
                  setTimeout(() => setSaveMessage(''), 3000);
                } catch (err) {
                  setOfferError(err instanceof Error ? err.message : 'Unable to save offer.');
                }
              };
              const toggleOfferPkg = (pkgId: string) => {
                const current = offer.applicable_package_ids || [];
                const next = current.includes(pkgId)
                  ? current.filter((id) => id !== pkgId)
                  : [...current, pkgId];
                updateLocalOfferField({ applicable_package_ids: next });
              };

              return (
                <div
                  key={offer.id}
                  className={`p-4 sm:p-5 rounded-2xl border space-y-4 transition ${
                    isPublished
                      ? 'border-teal-200 dark:border-teal-800/80 bg-teal-50/20 dark:bg-teal-950/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {offer.title}
                      </span>
                      <Badge variant={isPublished ? 'green' : 'grey'} size="sm">
                        {isPublished ? 'Published (Public)' : 'Draft (Private)'}
                      </Badge>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                        ?offer={offer.slug}
                      </span>
                    </div>

                    <div className="flex items-center gap-3">
                      <label className="inline-flex items-center gap-2 cursor-pointer select-none">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                          {isPublished ? 'Live' : 'Draft'}
                        </span>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isPublished}
                          aria-label={`Toggle ${offer.title}`}
                          onClick={() => handleSaveSingleOffer(isPublished ? 'draft' : 'published')}
                          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                            isPublished ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        >
                          <span
                            className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                              isPublished ? 'translate-x-5' : 'translate-x-0'
                            }`}
                          />
                        </button>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleSaveSingleOffer()}
                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-xl bg-slate-900 dark:bg-slate-700 hover:bg-slate-800 text-white cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        <span>Save Offer</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Offer Title
                      </label>
                      <input
                        type="text"
                        value={offer.title}
                        onChange={(e) => updateLocalOfferField({ title: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Badge Label
                      </label>
                      <input
                        type="text"
                        value={offer.badge}
                        onChange={(e) => updateLocalOfferField({ badge: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                    {offer.benefit_type === 'percentage_discount' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                          Discount Percentage (%)
                        </label>
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={offer.discount_percent ?? 0}
                          onChange={(e) =>
                            updateLocalOfferField({ discount_percent: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                        />
                      </div>
                    )}
                    {offer.benefit_type === 'fixed_discount' && (
                      <div>
                        <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                          Fixed Discount per Learner (₹) *Required to publish
                        </label>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={offer.discount_amount ?? 0}
                          onChange={(e) =>
                            updateLocalOfferField({ discount_amount: Number(e.target.value) })
                          }
                          className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                        />
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Public Wording / Description
                      </label>
                      <textarea
                        rows={2}
                        value={offer.description}
                        onChange={(e) => updateLocalOfferField({ description: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Eligibility Rules
                      </label>
                      <textarea
                        rows={2}
                        value={offer.eligibility}
                        onChange={(e) => updateLocalOfferField({ eligibility: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                        Snapshot Terms Summary
                      </label>
                      <textarea
                        rows={2}
                        value={offer.terms}
                        onChange={(e) => updateLocalOfferField({ terms: e.target.value })}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                        Applicable Packages ({offer.applicable_package_ids.length === 0 ? 'All Active Packages' : `${offer.applicable_package_ids.length} selected`})
                      </span>
                      {offer.applicable_package_ids.length > 0 && (
                        <button
                          type="button"
                          onClick={() => updateLocalOfferField({ applicable_package_ids: [] })}
                          className="text-[11px] font-semibold text-teal-600 hover:underline cursor-pointer"
                        >
                          Reset to All Packages
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {packages.filter((p) => p.is_active).map((pkg) => {
                        const checked =
                          offer.applicable_package_ids.length === 0 ||
                          offer.applicable_package_ids.includes(pkg.id);
                        return (
                          <button
                            key={pkg.id}
                            type="button"
                            onClick={() => toggleOfferPkg(pkg.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition cursor-pointer ${
                              offer.applicable_package_ids.includes(pkg.id)
                                ? 'bg-teal-600 text-white border-teal-600'
                                : offer.applicable_package_ids.length === 0
                                  ? 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-teal-200 dark:border-teal-800'
                                  : 'bg-slate-100 dark:bg-slate-800 text-slate-400 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {checked ? '✓ ' : ''}{pkg.name} ({formatINR(pkg.fee)})
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB CONTENT: ACTIVITY LOG */}
      {activeTab === 'logs' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              System Audit Trail ({activityLogs.length} events)
            </h2>
            <span className="text-xs text-slate-400">Recorded automatically via DB triggers</span>
          </div>

          <div className="overflow-x-auto max-h-[500px]">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-100 dark:border-slate-800 text-slate-500 font-semibold sticky top-0">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">User</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Table</th>
                  <th className="py-3 px-4">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {activityLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-slate-400 whitespace-nowrap">
                      {formatDateTime(log.created_at)}
                    </td>
                    <td className="py-2.5 px-4 font-semibold text-slate-700 dark:text-slate-300">
                      {log.user_name}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.action === 'INSERT'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : log.action === 'UPDATE'
                            ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                            : 'bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300'
                        }`}
                      >
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-mono text-slate-500 uppercase">
                      {log.table_name}
                    </td>
                    <td className="py-2.5 px-4 text-slate-700 dark:text-slate-300 font-medium">
                      {log.details || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB CONTENT: LANDING PAGE CMS */}
      {activeTab === 'landing' && (
        <div className="space-y-6 max-w-4xl">
          {/* Header Action Bar */}
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-teal-600" />
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Landing Page CMS & Section Controller
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Toggle sections on/off, edit headlines, and update contact information shown to public visitors.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 border border-teal-200 dark:border-teal-800 hover:bg-teal-100 dark:hover:bg-teal-900/50 transition"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Preview Landing Page</span>
                <ExternalLink className="w-3 h-3" />
              </a>

              <button
                type="button"
                onClick={handleResetLandingToDefault}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Default</span>
              </button>
            </div>
          </div>

          {/* 1. Section Visibility Toggles Grid */}
          <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                1. Landing Page Section Visibility
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Enable or disable entire sections on the public website with a single click.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1">
              {[
                { key: 'hero' as const, label: 'Hero Banner', desc: 'Main headline, badge & call-to-action' },
                { key: 'courses' as const, label: 'Course Packages', desc: 'Two-Wheeler, Car & Licence cards' },
                { key: 'offers' as const, label: 'Special Offers CMS', desc: 'Published offers & birthday discount cards' },
                { key: 'renewal' as const, label: 'Licence Renewal', desc: 'Licence renewal assistance banner & link' },
                { key: 'videoGallery' as const, label: 'Video Gallery', desc: '9:16 driving lesson videos & library link' },
                { key: 'whyUs' as const, label: 'Why Choose Us', desc: '6 key academy benefits & badges' },
                { key: 'howItWorks' as const, label: 'How It Works', desc: '4 sequential steps for learners' },
                { key: 'trafficRules' as const, label: 'Traffic Rules', desc: 'Interactive road signs library' },
                { key: 'testimonials' as const, label: 'Student Reviews', desc: 'Verified graduate testimonials' },
                { key: 'faq' as const, label: 'FAQ Accordion', desc: 'Common questions & licensing rules' },
                { key: 'contact' as const, label: 'Enquiry & Contact', desc: 'Quick enquiry form & campus address' },
              ].map((item) => {
                const isEnabled = landingConfig.sections[item.key] !== false;
                return (
                  <div
                    key={item.key}
                    onClick={() => handleToggleSection(item.key)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer flex flex-col justify-between space-y-3 ${
                      isEnabled
                        ? 'border-teal-500 bg-teal-50/40 dark:bg-teal-950/20 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/20 opacity-60'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {item.label}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                            isEnabled
                              ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/60 dark:text-teal-300'
                              : 'bg-slate-200 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {isEnabled ? 'Active' : 'Hidden'}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                        {item.desc}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 dark:border-slate-800 text-[11px] text-slate-500">
                      <span>Click to toggle</span>
                      <span className="font-semibold text-teal-600 dark:text-teal-400">
                        {isEnabled ? 'Turn OFF' : 'Turn ON'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Form for copy & contact editing */}
          <form onSubmit={handleSaveLandingConfig} className="space-y-6">
            {/* 2. Hero Section Content */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                2. Hero Section Messaging
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Main Headline (First Part)
                  </label>
                  <input
                    type="text"
                    required
                    value={landingConfig.hero.headline}
                    onChange={(e) =>
                      setLandingConfig({
                        ...landingConfig,
                        hero: { ...landingConfig.hero, headline: e.target.value },
                      })
                    }
                    placeholder="e.g. Learn to Drive with"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Highlight Word (Amber Gradient)
                  </label>
                  <input
                    type="text"
                    required
                    value={landingConfig.hero.highlightWord}
                    onChange={(e) =>
                      setLandingConfig({
                        ...landingConfig,
                        hero: { ...landingConfig.hero, highlightWord: e.target.value },
                      })
                    }
                    placeholder="e.g. Confidence"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Top Pill Badge Text
                </label>
                <input
                  type="text"
                  value={landingConfig.hero.badge}
                  onChange={(e) =>
                    setLandingConfig({
                      ...landingConfig,
                      hero: { ...landingConfig.hero, badge: e.target.value },
                    })
                  }
                  placeholder="e.g. Govt. Approved Driving Academy • Admissions Open"
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Hero Subheadline
                </label>
                <textarea
                  rows={2}
                  required
                  value={landingConfig.hero.subheadline}
                  onChange={(e) =>
                    setLandingConfig({
                      ...landingConfig,
                      hero: { ...landingConfig.hero, subheadline: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* 3. Academy Details & Public Contact Info */}
            <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                3. Academy Details & Contact Info (Landing Page & Footer)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Updates the public website Call buttons, WhatsApp links, and contact details across all devices.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Academy Display Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={landingConfig.schoolName}
                    onChange={(e) => setLandingConfig({ ...landingConfig, schoolName: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={landingConfig.tagline}
                    onChange={(e) => setLandingConfig({ ...landingConfig, tagline: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Helpline / Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={landingConfig.phone}
                    onChange={(e) => setLandingConfig({ ...landingConfig, phone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Alternate Phone
                  </label>
                  <input
                    type="text"
                    value={landingConfig.altPhone}
                    onChange={(e) => setLandingConfig({ ...landingConfig, altPhone: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    WhatsApp Number (with country code)
                  </label>
                  <input
                    type="text"
                    value={landingConfig.whatsappNumber}
                    onChange={(e) => setLandingConfig({ ...landingConfig, whatsappNumber: e.target.value })}
                    placeholder="+919845012345"
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  Enquiry Email Address *
                </label>
                <input
                  type="email"
                  required
                  value={landingConfig.email}
                  onChange={(e) => setLandingConfig({ ...landingConfig, email: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Address Line 1
                  </label>
                  <input
                    type="text"
                    value={landingConfig.addressLine1}
                    onChange={(e) => setLandingConfig({ ...landingConfig, addressLine1: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Address Line 2 (Landmark)
                  </label>
                  <input
                    type="text"
                    value={landingConfig.addressLine2}
                    onChange={(e) => setLandingConfig({ ...landingConfig, addressLine2: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  City, State & Pincode
                </label>
                <input
                  type="text"
                  value={landingConfig.city}
                  onChange={(e) => setLandingConfig({ ...landingConfig, city: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Opening Hours
                  </label>
                  <input
                    type="text"
                    value={landingConfig.openingHours}
                    onChange={(e) => setLandingConfig({ ...landingConfig, openingHours: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Operating Days
                  </label>
                  <input
                    type="text"
                    value={landingConfig.operatingDays}
                    onChange={(e) => setLandingConfig({ ...landingConfig, operatingDays: e.target.value })}
                    className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>

            {/* Save Button */}
            <div className="flex items-center justify-between pt-2">
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-3 bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm rounded-xl shadow-md shadow-teal-600/20 transition cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>Save Landing Page Configuration</span>
              </button>

              <span className="text-xs text-slate-400">
                Changes apply instantly across all visitor browsers.
              </span>
            </div>
          </form>

          {/* 4. Offers & Promotions CMS */}
          {renderOffersCmsPanel('4. Special Offers & Promotions CMS')}
        </div>
      )}

      {/* TAB CONTENT: DEDICATED SPECIAL OFFERS QUICK TOGGLE & EDITOR */}
      {activeTab === 'offers' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Tag className="w-5 h-5 text-teal-600" />
                <span>Special Offers Toggle &amp; Editor</span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Control whether the Offers section appears on the website and toggle individual offers Live or Draft.
              </p>
            </div>
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                Public Offers Section: {landingConfig.sections.offers !== false ? 'ON' : 'OFF'}
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={landingConfig.sections.offers !== false}
                onClick={() => handleToggleSection('offers')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                  landingConfig.sections.offers !== false ? 'bg-teal-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    landingConfig.sections.offers !== false ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {renderOffersCmsPanel('Special Offers & Promotions CMS')}
        </div>
      )}

      {/* TAB CONTENT: VIDEO GALLERY CMS (node 28:19403) */}
      {activeTab === 'videos' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setEditingVideo(null);
                  setVideoError('');
                  setUploadStatusMsg('');
                  setVideoForm({
                    title: `School video ${String(videos.length + 1).padStart(2, '0')}`,
                    duration: '0:55',
                    orientation: 'portrait',
                    status: 'published',
                    featuredOnHomepage: false,
                    videoUrl: '',
                    posterUrl: '',
                    description: '',
                  });
                  setIsVideoModalOpen(true);
                }}
                className="px-4 py-2.5 rounded-[10px] bg-[#042d65] hover:bg-[#032350] text-white text-[13px] font-semibold cursor-pointer"
              >
                + Add video
              </button>
              <button
                type="button"
                onClick={() => setIsReorderingVideos((prev) => !prev)}
                className={`px-4 py-2.5 rounded-[10px] border text-[13px] font-semibold cursor-pointer ${
                  isReorderingVideos
                    ? 'bg-[#b7cef2] border-[#9bbbe9] text-[#071e40]'
                    : 'bg-white border-[#d5e1f0] text-[#042d65] hover:bg-[#f4f7fc]'
                }`}
              >
                {isReorderingVideos ? 'Done reordering' : 'Reorder videos'}
              </button>
              <a
                href="/videos"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[10px] bg-white border border-[#d5e1f0] text-[#042d65] text-[13px] font-semibold hover:bg-[#f4f7fc]"
              >
                <span>Public preview</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {videoError && (
            <div className="p-3 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[12px] font-semibold text-[#9d3439]">
              {videoError}
            </div>
          )}

          <div className="bg-white dark:bg-slate-900 border border-[#d5e1f0] dark:border-slate-800 rounded-[12px] p-5 space-y-4">
            <div>
              <h2 className="text-[18px] font-semibold text-[#071e40] dark:text-white">School videos</h2>
              <p className="text-[12px] text-[#435878]">
                {videos.length} video records · {videos.filter((v) => v.status === 'published').length} published ·{' '}
                {videos.filter((v) => v.featuredOnHomepage).length} featured (max 4 on homepage · 9:16 portrait default)
              </p>
            </div>

            <div className="hidden md:grid md:grid-cols-12 gap-3 items-center bg-[#dde9f8] px-4 py-2.5 rounded-[8px] text-[11px] font-bold uppercase text-[#042d65]">
              <span className="col-span-5">THUMBNAIL &amp; TITLE</span>
              <span className="col-span-1 text-center">ORDER</span>
              <span className="col-span-2">HOMEPAGE</span>
              <span className="col-span-2">PUBLICATION</span>
              <span className="col-span-2 text-right">EDIT</span>
            </div>

            <div className="divide-y divide-[#d5e1f0] dark:divide-slate-800">
              {videos.map((video, idx) => {
                const isPublished = video.status === 'published';
                return (
                  <div
                    key={video.id}
                    className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center py-3 px-2 rounded-[8px] hover:bg-[#f4f7fc]/70 transition"
                  >
                    <div className="md:col-span-5 flex items-center gap-3.5 min-w-0">
                      <div className="w-14 shrink-0">
                        <VideoPoster
                          order={video.order}
                          orientation={video.orientation || 'portrait'}
                          posterUrl={video.posterUrl}
                          title={video.title}
                          compact
                          enforceAspectRatio={false}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-semibold text-[#071e40] dark:text-white truncate">
                          {video.title}
                        </p>
                        <p className="text-[12px] text-[#435878]">
                          {video.duration} · {video.orientation === 'landscape' ? 'Landscape (16:9)' : 'Portrait (9:16)'}
                        </p>
                      </div>
                    </div>

                    <div className="md:col-span-1 flex items-center justify-start md:justify-center gap-1">
                      <span className="text-[13px] font-semibold text-[#071e40] font-mono">
                        {String(video.order).padStart(2, '0')}
                      </span>
                      {isReorderingVideos && (
                        <div className="flex flex-col">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              try {
                                const copy = [...videos];
                                [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                                setVideos(db.saveVideos(copy, role));
                              } catch (err) {
                                setVideoError(err instanceof Error ? err.message : 'Unable to reorder videos.');
                              }
                            }}
                            className="p-0.5 text-[#042d65] disabled:opacity-30 cursor-pointer"
                            aria-label="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === videos.length - 1}
                            onClick={() => {
                              try {
                                const copy = [...videos];
                                [copy[idx], copy[idx + 1]] = [copy[idx + 1], copy[idx]];
                                setVideos(db.saveVideos(copy, role));
                              } catch (err) {
                                setVideoError(err instanceof Error ? err.message : 'Unable to reorder videos.');
                              }
                            }}
                            className="p-0.5 text-[#042d65] disabled:opacity-30 cursor-pointer"
                            aria-label="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        onClick={() => {
                          setVideoError('');
                          const featuredCount = videos.filter((v) => v.featuredOnHomepage).length;
                          if (!video.featuredOnHomepage && featuredCount >= 4) {
                            setVideoError('Maximum 4 videos can be featured on the homepage. Unfeature one first.');
                            return;
                          }
                          try {
                            const next = videos.map((v) =>
                              v.id === video.id ? { ...v, featuredOnHomepage: !v.featuredOnHomepage } : v
                            );
                            setVideos(db.saveVideos(next, role));
                          } catch (err) {
                            setVideoError(err instanceof Error ? err.message : 'Unable to update video.');
                          }
                        }}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold cursor-pointer ${
                          video.featuredOnHomepage
                            ? 'bg-[#b7cef2] text-[#071e40]'
                            : 'bg-[#f4f7fc] text-[#435878] border border-[#d5e1f0]'
                        }`}
                      >
                        {video.featuredOnHomepage ? 'Featured' : 'Not featured'}
                      </button>
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        onClick={() => {
                          setVideoError('');
                          try {
                            const next = videos.map((v) =>
                              v.id === video.id
                                ? { ...v, status: (isPublished ? 'draft' : 'published') as 'published' | 'draft' }
                                : v
                            );
                            setVideos(db.saveVideos(next, role));
                          } catch (err) {
                            setVideoError(err instanceof Error ? err.message : 'Unable to update video status.');
                          }
                        }}
                        className={`px-2.5 py-1 rounded-[6px] text-[11px] font-semibold cursor-pointer ${
                          isPublished
                            ? 'bg-[#dde9f8] text-[#042d65]'
                            : 'bg-[#f4f7fc] text-[#435878] border border-[#d5e1f0]'
                        }`}
                      >
                        {isPublished ? '✓ Published' : 'Draft'}
                      </button>
                    </div>

                    <div className="md:col-span-2 flex justify-start md:justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingVideo(video);
                          setVideoError('');
                          setUploadStatusMsg('');
                          setVideoForm({
                            title: video.title,
                            duration: video.duration,
                            orientation: video.orientation || 'portrait',
                            status: video.status,
                            featuredOnHomepage: video.featuredOnHomepage,
                            videoUrl: video.videoUrl || '',
                            posterUrl: video.posterUrl || '',
                            description: video.description || '',
                          });
                          setIsVideoModalOpen(true);
                        }}
                        className="px-3.5 py-1.5 rounded-[8px] bg-white border border-[#d5e1f0] text-[#042d65] text-[12px] font-semibold hover:bg-[#f4f7fc] cursor-pointer"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <Modal
            isOpen={isVideoModalOpen}
            onClose={() => setIsVideoModalOpen(false)}
            title={editingVideo ? `Edit ${editingVideo.title}` : 'Add School Video'}
            description="Configure 9:16 portrait (or 16:9) video details, playback URL, and homepage visibility."
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setVideoError('');
                const featuredElsewhere = videos.filter(
                  (v) => v.featuredOnHomepage && v.id !== editingVideo?.id
                ).length;
                if (videoForm.featuredOnHomepage && featuredElsewhere >= 4) {
                  setVideoError('Maximum 4 videos can be featured on the homepage.');
                  return;
                }
                try {
                  if (editingVideo) {
                    const next = videos.map((v) =>
                      v.id === editingVideo.id ? { ...v, ...videoForm } : v
                    );
                    setVideos(db.saveVideos(next, role));
                  } else {
                    const newItem: SchoolVideoItem = {
                      id: `video-${Date.now()}`,
                      order: videos.length + 1,
                      ...videoForm,
                    };
                    setVideos(db.saveVideos([...videos, newItem], role));
                  }
                  setIsVideoModalOpen(false);
                  setSaveMessage('Video gallery updated!');
                  setTimeout(() => setSaveMessage(''), 3000);
                } catch (err) {
                  setVideoError(err instanceof Error ? err.message : 'Unable to save video.');
                }
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Video title *</label>
                  <input
                    type="text"
                    required
                    value={videoForm.title}
                    onChange={(e) => setVideoForm({ ...videoForm, title: e.target.value })}
                    className="dd-input w-full px-3"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Duration *</label>
                  <input
                    type="text"
                    required
                    placeholder="0:48"
                    value={videoForm.duration}
                    onChange={(e) => setVideoForm({ ...videoForm, duration: e.target.value })}
                    className="dd-input w-full px-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Format / Aspect ratio</label>
                  <select
                    value={videoForm.orientation}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, orientation: e.target.value as 'portrait' | 'landscape' })
                    }
                    className="dd-input w-full px-3"
                  >
                    <option value="portrait">Portrait (9:16)</option>
                    <option value="landscape">Landscape (16:9)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">Publication status</label>
                  <select
                    value={videoForm.status}
                    onChange={(e) =>
                      setVideoForm({ ...videoForm, status: e.target.value as 'published' | 'draft' })
                    }
                    className="dd-input w-full px-3"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] mb-1">
                  Upload Video File (Phone / Computer — no URL needed)
                </label>
                <div className="p-3.5 rounded-[10px] border border-dashed border-[#9bbbe9] bg-[#f4f7fc] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-[8px] bg-[#042d65] hover:bg-[#032350] text-white text-[12px] font-semibold cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isUploadingVideo ? 'Uploading video...' : 'Choose MP4 / MOV / WebM'}</span>
                      <input
                        type="file"
                        accept="video/mp4,video/quicktime,video/webm,video/x-m4v,video/*"
                        disabled={isUploadingVideo}
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          if (!file) return;
                          setVideoError('');
                          setUploadStatusMsg('Inspecting video & uploading...');
                          setIsUploadingVideo(true);

                          try {
                            // Auto-detect duration, portrait/landscape, and capture poster thumbnail locally
                            const objectUrl = URL.createObjectURL(file);
                            let detectedDuration = videoForm.duration;
                            let detectedOrientation: 'portrait' | 'landscape' = videoForm.orientation;
                            let posterBlob: Blob | null = null;

                            try {
                              const meta = await new Promise<{
                                duration: number;
                                width: number;
                                height: number;
                                thumb: Blob | null;
                              }>((resolve) => {
                                const probe = document.createElement('video');
                                probe.preload = 'metadata';
                                probe.muted = true;
                                probe.playsInline = true;
                                probe.src = objectUrl;
                                const finish = (thumb: Blob | null) =>
                                  resolve({
                                    duration: probe.duration || 0,
                                    width: probe.videoWidth || 0,
                                    height: probe.videoHeight || 0,
                                    thumb,
                                  });
                                probe.onloadeddata = () => {
                                  const seekTarget = probe.duration && probe.duration > 1 ? 0.8 : 0.1;
                                  probe.currentTime = seekTarget;
                                };
                                probe.onseeked = () => {
                                  try {
                                    const canvas = document.createElement('canvas');
                                    canvas.width = probe.videoWidth || 480;
                                    canvas.height = probe.videoHeight || 850;
                                    const ctx = canvas.getContext('2d');
                                    if (ctx) {
                                      ctx.drawImage(probe, 0, 0, canvas.width, canvas.height);
                                      canvas.toBlob((blob) => finish(blob), 'image/jpeg', 0.82);
                                      return;
                                    }
                                  } catch {
                                    // ignore canvas failures cleanly
                                  }
                                  finish(null);
                                };
                                probe.onerror = () => finish(null);
                              });

                              if (meta.duration > 0 && Number.isFinite(meta.duration)) {
                                const secs = Math.max(1, Math.round(meta.duration));
                                detectedDuration = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
                              }
                              if (meta.width > 0 && meta.height > 0) {
                                detectedOrientation = meta.width > meta.height ? 'landscape' : 'portrait';
                              }
                              posterBlob = meta.thumb;
                            } finally {
                              URL.revokeObjectURL(objectUrl);
                            }

                            const vidUpload = await db.uploadVideoMedia(file, 'clips');
                            if (vidUpload.error || !vidUpload.publicUrl) {
                              setVideoError(vidUpload.error || 'Could not upload video.');
                              setUploadStatusMsg('');
                              return;
                            }

                            let uploadedPosterUrl = videoForm.posterUrl;
                            if (posterBlob) {
                              const posterName = file.name.replace(/\.[^.]+$/, '') + '-poster.jpg';
                              const posterUpload = await db.uploadVideoMedia(posterBlob, 'posters', posterName);
                              if (posterUpload.publicUrl) {
                                uploadedPosterUrl = posterUpload.publicUrl;
                              }
                            }

                            setVideoForm((prev) => ({
                              ...prev,
                              videoUrl: vidUpload.publicUrl || prev.videoUrl,
                              posterUrl: uploadedPosterUrl,
                              duration: detectedDuration,
                              orientation: detectedOrientation,
                            }));
                            setUploadStatusMsg('Video uploaded! Duration & thumbnail filled automatically.');
                          } finally {
                            setIsUploadingVideo(false);
                          }
                        }}
                      />
                    </label>
                    <span className="text-[11px] text-[#435878] dark:text-slate-400">
                      Auto-detects duration, 9:16/16:9 &amp; thumbnail
                    </span>
                  </div>
                  {uploadStatusMsg && (
                    <p className="text-[11px] font-semibold text-[#042d65] dark:text-teal-300">{uploadStatusMsg}</p>
                  )}
                  {videoError && (
                    <p className="text-[11px] font-semibold text-[#9d3439] dark:text-rose-400">{videoError}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
                  Video File / MP4 / YouTube URL (auto-filled on upload)
                </label>
                <input
                  type="text"
                  placeholder="https://... or /videos/lesson-clip.mp4"
                  value={videoForm.videoUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, videoUrl: e.target.value })}
                  className="dd-input w-full px-3"
                />
              </div>

              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200">
                    Custom Poster Image URL (optional)
                  </label>
                  <label className="text-[11px] font-semibold text-[#042d65] dark:text-teal-300 hover:underline cursor-pointer">
                    <span>{isUploadingPoster ? 'Uploading...' : 'Upload Poster Image'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/*"
                      disabled={isUploadingPoster}
                      className="hidden"
                      onChange={async (e) => {
                        const imgFile = e.target.files?.[0];
                        e.target.value = '';
                        if (!imgFile) return;
                        setVideoError('');
                        setIsUploadingPoster(true);
                        try {
                          const res = await db.uploadVideoMedia(imgFile, 'posters');
                          if (res.error || !res.publicUrl) {
                            setVideoError(res.error || 'Could not upload poster image.');
                          } else {
                            setVideoForm((prev) => ({ ...prev, posterUrl: res.publicUrl || '' }));
                          }
                        } finally {
                          setIsUploadingPoster(false);
                        }
                      }}
                    />
                  </label>
                </div>
                <input
                  type="text"
                  placeholder="https://... or /videos/poster.jpg"
                  value={videoForm.posterUrl}
                  onChange={(e) => setVideoForm({ ...videoForm, posterUrl: e.target.value })}
                  className="dd-input w-full px-3"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] mb-1">Description</label>
                <input
                  type="text"
                  value={videoForm.description}
                  onChange={(e) => setVideoForm({ ...videoForm, description: e.target.value })}
                  className="dd-input w-full px-3"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-[13px] font-medium text-[#071e40] dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={videoForm.featuredOnHomepage}
                  onChange={(e) => setVideoForm({ ...videoForm, featuredOnHomepage: e.target.checked })}
                  className="accent-[#042d65]"
                />
                <span>Feature on homepage (“Watch our driving lessons”)</span>
              </label>

              <div className="flex items-center justify-between pt-2">
                {editingVideo ? (
                  <button
                    type="button"
                    onClick={() => {
                      const target = editingVideo;
                      setConfirmAction({
                        title: 'Delete Video',
                        message: `Remove "${target.title}" from Video Gallery?`,
                        confirmLabel: 'Delete Video',
                        onConfirm: () => {
                          try {
                            setVideos(db.deleteVideoItem(target.id, role));
                            setIsVideoModalOpen(false);
                          } catch (err) {
                            setVideoError(err instanceof Error ? err.message : 'Unable to delete video.');
                          }
                        },
                      });
                    }}
                    className="text-[12px] font-semibold text-[#9d3439] hover:underline cursor-pointer"
                  >
                    Delete video
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsVideoModalOpen(false)}
                    className="px-4 py-2 rounded-[8px] border border-[#d5e1f0] text-[12px] font-semibold text-[#435878] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-[8px] bg-[#042d65] hover:bg-[#032350] text-white text-[12px] font-semibold cursor-pointer"
                  >
                    Save video
                  </button>
                </div>
              </div>
            </form>
          </Modal>
        </div>
      )}

      {/* Package Add / Edit Modal */}
      <Modal
        isOpen={isPkgModalOpen}
        onClose={() => setIsPkgModalOpen(false)}
        title={editingPkg ? 'Edit Package' : 'Create New Training Package'}
      >
        <form onSubmit={handleSavePkg} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Package Name *
            </label>
            <input
              type="text"
              required
              value={pkgForm.name}
              onChange={(e) => setPkgForm({ ...pkgForm, name: e.target.value })}
              placeholder="e.g. Intensive 15-Day Car Bootcamp"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Vehicle Type *
              </label>
              <select
                value={pkgForm.vehicle_type}
                onChange={(e) => setPkgForm({ ...pkgForm, vehicle_type: e.target.value as any })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
              >
                <option value="car">Four-Wheeler (Car)</option>
                <option value="bike">Two-Wheeler (Bike/Scooter)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Total Classes (30 min each) *
              </label>
              <input
                type="number"
                min={1}
                required
                value={pkgForm.total_classes}
                onChange={(e) => setPkgForm({ ...pkgForm, total_classes: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Total Fee (₹) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={pkgForm.fee}
                onChange={(e) => setPkgForm({ ...pkgForm, fee: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Validity (Days)
              </label>
              <input
                type="number"
                min={1}
                value={pkgForm.validity_days || ''}
                onChange={(e) => setPkgForm({ ...pkgForm, validity_days: Number(e.target.value) })}
                placeholder="e.g. 60"
                className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              Description & Curriculum Highlights
            </label>
            <textarea
              rows={3}
              value={pkgForm.description}
              onChange={(e) => setPkgForm({ ...pkgForm, description: e.target.value })}
              placeholder="What does this package include? (e.g. traffic rules, reverse parking, simulator training)"
              className="w-full px-3 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsPkgModalOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold rounded-xl bg-teal-600 hover:bg-teal-700 text-white shadow-xs"
            >
              {editingPkg ? 'Save Changes' : 'Create Package'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Clear Confirmation Modal */}
      <Modal
        isOpen={isResetConfirmOpen}
        onClose={() => setIsResetConfirmOpen(false)}
        title="Clear All Data (Start Fresh)?"
        maxWidth="sm"
      >
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-rose-600 bg-rose-50 dark:bg-rose-950/40 p-3.5 rounded-xl border border-rose-200 dark:border-rose-900">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <p className="text-xs font-medium">
              This will clear all operational records (candidates, enrolments, enquiries, renewal cases, appointments, payments, expenses, instructors, and vehicles) while preserving your Packages, Offers CMS, and School Settings.
            </p>
          </div>
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setIsResetConfirmOpen(false)}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              onClick={handleClearData}
              className="px-4 py-2 text-xs font-bold rounded-xl bg-rose-600 hover:bg-rose-700 text-white"
            >
              Confirm Clear All
            </button>
          </div>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(confirmAction)}
        onClose={() => setConfirmAction(null)}
        onConfirm={() => {
          confirmAction?.onConfirm();
        }}
        title={confirmAction?.title || 'Confirm Action'}
        message={confirmAction?.message || ''}
        confirmLabel={confirmAction?.confirmLabel || 'Confirm'}
      />

      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />
    </div>
  );
};
