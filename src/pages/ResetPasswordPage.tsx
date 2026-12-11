import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  KeyRound,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandLockup } from '../components/common/BrandLockup';
import { Button } from '../components/common/Button';
import { getPasswordStrength } from '../components/common/ChangePasswordModal';

export const ResetPasswordPage: React.FC = () => {
  const { completePasswordReset, isAuthenticated, isSupabaseConnected } = useAuth();
  const navigate = useNavigate();

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const strength = getPasswordStrength(newPassword);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (newPassword.length < 8) {
      setErrorMsg('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const res = await completePasswordReset(newPassword);
      if (res.success) {
        setSuccessMsg(res.message || 'Password updated successfully.');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        setErrorMsg(res.error || 'Could not reset password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#dde9f8] text-[#071e40] flex flex-col lg:flex-row">
      <div className="lg:w-1/2 bg-[#dde9f8] px-6 py-10 sm:px-12 lg:p-[72px] flex flex-col justify-center gap-5">
        <div className="flex items-center justify-between">
          <BrandLockup />
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#042d65] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Sign In</span>
          </Link>
        </div>

        <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65] mt-2">
          GYM DRIVING SCHOOL  /  ACCOUNT RECOVERY
        </p>
        <h1 className="text-[36px] sm:text-[48px] font-bold leading-[1.15] text-[#071e40]">
          Set a new password.
        </h1>
        <p className="text-[14px] text-[#435878] leading-[1.5] max-w-md">
          Choose a strong password with at least 8 characters, letters, and numbers to secure your DriveDesk account.
        </p>
      </div>

      <div className="lg:w-1/2 bg-[#f4f7fc] px-6 py-10 sm:px-12 lg:p-[72px] flex items-center justify-center flex-1">
        <div className="w-full max-w-[460px] bg-white border border-[#d5e1f0] rounded-[12px] p-6 sm:p-7 flex flex-col gap-4">
          <div>
            <h2 className="text-[20px] font-semibold text-[#071e40] leading-[1.32]">
              Create New Password
            </h2>
            <p className="text-[13px] text-[#435878] mt-1">
              Complete your password recovery for Gym Driving School.
            </p>
          </div>

          {!isSupabaseConnected && (
            <div className="p-3 rounded-[8px] bg-[#fff0db] border border-[#f4d7ac] text-[12px] text-[#8a4117] font-medium">
              Supabase Cloud authentication is required for password recovery links.
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[12px] text-[#9d3439] font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-[8px] bg-[#dde9f8] border border-[#c6daf6] text-[12px] text-[#042d65] font-medium flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
              <Button
                type="button"
                variant="primary"
                fullWidth
                onClick={() => navigate(isAuthenticated ? '/dashboard' : '/login')}
              >
                <span>{isAuthenticated ? 'Continue to Dashboard' : 'Sign In with New Password'}</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] mb-1">
                  New Password (min 8 chars)
                </label>
                <div className="relative">
                  <ShieldCheck className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Enter new password"
                    className="dd-input w-full pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew((p) => !p)}
                    aria-label={showNew ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 p-1 text-[#435878] hover:text-[#042d65] cursor-pointer"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {newPassword && (
                  <div className="mt-2 space-y-1">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-[#435878]">Strength</span>
                      <span className="font-semibold text-[#071e40]">{strength.label}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full ${
                            strength.score >= step ? strength.barClass : 'bg-[#d5e1f0]'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#071e40] mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="dd-input w-full pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}
                    className="absolute right-2.5 top-2.5 p-1 text-[#435878] hover:text-[#042d65] cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading || !isSupabaseConnected}>
                {loading ? 'Updating Password...' : 'Save New Password'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
