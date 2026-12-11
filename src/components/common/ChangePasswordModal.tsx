import React, { useState, useEffect } from 'react';
import {
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import { Modal } from './Modal';
import { Button } from './Button';
import { useAuth } from '../../context/AuthContext';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function getPasswordStrength(pwd: string): {
  label: string;
  score: number;
  barClass: string;
  hasMinLength: boolean;
  hasLetterAndNumber: boolean;
} {
  const hasMinLength = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasDigit = /[0-9]/.test(pwd);
  const hasSymbol = /[^A-Za-z0-9]/.test(pwd);
  const hasLetterAndNumber = (hasUpper || hasLower) && hasDigit;

  let score = 0;
  if (hasMinLength) score++;
  if (hasUpper && hasLower) score++;
  if (hasDigit) score++;
  if (hasSymbol || pwd.length >= 12) score++;

  if (!pwd) {
    return { label: '', score: 0, barClass: 'bg-[#d5e1f0]', hasMinLength, hasLetterAndNumber };
  }
  if (score <= 1) {
    return { label: 'Weak', score: 1, barClass: 'bg-[#9d3439]', hasMinLength, hasLetterAndNumber };
  }
  if (score === 2) {
    return { label: 'Fair', score: 2, barClass: 'bg-amber-500', hasMinLength, hasLetterAndNumber };
  }
  if (score === 3) {
    return { label: 'Good', score: 3, barClass: 'bg-[#0f4c9c]', hasMinLength, hasLetterAndNumber };
  }
  return { label: 'Strong', score: 4, barClass: 'bg-emerald-600', hasMinLength, hasLetterAndNumber };
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ isOpen, onClose }) => {
  const { user, changePassword, requestPasswordReset, isSupabaseConnected } = useAuth();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (isOpen) {
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setShowCurrent(false);
      setShowNew(false);
      setShowConfirm(false);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  const isDemoUser = Boolean(user?.id?.startsWith('demo-'));
  const strength = getPasswordStrength(newPassword);
  const passwordsMatch = Boolean(confirmPassword) && newPassword === confirmPassword;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!currentPassword) {
      setErrorMsg('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('New password and confirmation do not match.');
      return;
    }
    if (newPassword === currentPassword) {
      setErrorMsg('Please choose a new password different from your current one.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await changePassword(currentPassword, newPassword);
      if (res.success) {
        setSuccessMsg(res.message || 'Password updated successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setErrorMsg(res.error || 'Could not update password.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendResetEmail = async () => {
    if (!user?.email) return;
    setErrorMsg('');
    setSuccessMsg('');
    setSendingReset(true);
    try {
      const res = await requestPasswordReset(user.email);
      if (res.success) {
        setSuccessMsg(res.message || `Password reset link sent to ${user.email}.`);
      } else {
        setErrorMsg(res.error || 'Could not send reset email.');
      }
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Change Account Password"
      description={user?.email ? `Signed in as ${user.email} (${user.role.toUpperCase()})` : undefined}
      maxWidth="md"
    >
      <div className="space-y-4">
        {(isDemoUser || !isSupabaseConnected) && (
          <div className="p-3 rounded-[8px] bg-[#fff0db] border border-[#f4d7ac] text-[12px] text-[#8a4117] font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              You are viewing a local demo session. Sign in with a Supabase Cloud account to change your password.
            </span>
          </div>
        )}

        {errorMsg && (
          <div className="p-3 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[12px] text-[#9d3439] font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 rounded-[8px] bg-[#dde9f8] border border-[#c6daf6] text-[12px] text-[#042d65] font-medium flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
              Current Password *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-3 text-[#435878] dark:text-slate-400" />
              <input
                type={showCurrent ? 'text' : 'password'}
                required
                autoComplete="current-password"
                disabled={isDemoUser || !isSupabaseConnected}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                className="dd-input w-full pl-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowCurrent((p) => !p)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="absolute right-2.5 top-2.5 p-1 text-[#435878] dark:text-slate-400 hover:text-[#042d65] dark:hover:text-slate-200 cursor-pointer"
              >
                {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
              New Password (min 8 chars) *
            </label>
            <div className="relative">
              <ShieldCheck className="w-4 h-4 absolute left-3 top-3 text-[#435878] dark:text-slate-400" />
              <input
                type={showNew ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={isDemoUser || !isSupabaseConnected}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter strong new password"
                className="dd-input w-full pl-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowNew((p) => !p)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute right-2.5 top-2.5 p-1 text-[#435878] dark:text-slate-400 hover:text-[#042d65] dark:hover:text-slate-200 cursor-pointer"
              >
                {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {newPassword && (
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-[#435878] dark:text-slate-400">Password strength</span>
                  <span className="font-semibold text-[#071e40] dark:text-slate-200">{strength.label}</span>
                </div>
                <div className="grid grid-cols-4 gap-1">
                  {[1, 2, 3, 4].map((step) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-colors ${
                        strength.score >= step ? strength.barClass : 'bg-[#d5e1f0] dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap gap-3 text-[11px] text-[#435878] dark:text-slate-400 pt-0.5">
                  <span className={strength.hasMinLength ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}>
                    {strength.hasMinLength ? '✓' : '○'} 8+ characters
                  </span>
                  <span className={strength.hasLetterAndNumber ? 'text-emerald-600 dark:text-emerald-400 font-semibold' : ''}>
                    {strength.hasLetterAndNumber ? '✓' : '○'} Letters &amp; number
                  </span>
                </div>
              </div>
            )}
          </div>

          <div>
            <label className="block text-[12px] font-semibold text-[#071e40] dark:text-slate-200 mb-1">
              Confirm New Password *
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute left-3 top-3 text-[#435878] dark:text-slate-400" />
              <input
                type={showConfirm ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                disabled={isDemoUser || !isSupabaseConnected}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="dd-input w-full pl-9 pr-10"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((p) => !p)}
                aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                className="absolute right-2.5 top-2.5 p-1 text-[#435878] dark:text-slate-400 hover:text-[#042d65] dark:hover:text-slate-200 cursor-pointer"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {confirmPassword && !passwordsMatch && (
              <p className="text-[11px] font-medium text-[#9d3439] dark:text-rose-400 mt-1">
                Passwords do not match.
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[#d5e1f0] dark:border-slate-800">
            <button
              type="button"
              disabled={sendingReset || isDemoUser || !isSupabaseConnected}
              onClick={handleSendResetEmail}
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#042d65] dark:text-teal-300 hover:underline disabled:opacity-50 cursor-pointer"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{sendingReset ? 'Sending reset link...' : 'Forgot current password? Email reset link'}</span>
            </button>

            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={submitting || isDemoUser || !isSupabaseConnected}
              >
                {submitting ? 'Updating...' : 'Update Password'}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </Modal>
  );
};
