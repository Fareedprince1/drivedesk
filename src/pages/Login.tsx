import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ShieldAlert,
  KeyRound,
  Mail,
  User,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Copy,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  Eye,
  EyeOff,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';
import { BrandLockup } from '../components/common/BrandLockup';
import { Button } from '../components/common/Button';

export const Login: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'signin' | 'signup' | 'forgot'>('signin');

  // Sign In Form State
  const [signInEmail, setSignInEmail] = useState('');
  const [signInPassword, setSignInPassword] = useState('');
  const [showSignInPassword, setShowSignInPassword] = useState(false);

  // Forgot Password State
  const [forgotEmail, setForgotEmail] = useState('');

  // Sign Up Form State
  const [signUpName, setSignUpName] = useState('');
  const [signUpEmail, setSignUpEmail] = useState('');
  const [signUpPassword, setSignUpPassword] = useState('');
  const [showSignUpPassword, setShowSignUpPassword] = useState(false);
  const [signUpRole, setSignUpRole] = useState<UserRole>('staff');
  const [signUpAdminEmail, setSignUpAdminEmail] = useState('');

  // UI Feedback States
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [requiresConfirmation, setRequiresConfirmation] = useState(false);
  const [showSqlHelper, setShowSqlHelper] = useState(false);
  const [copiedSql, setCopiedSql] = useState(false);

  const { login, signup, requestPasswordReset, loginAsDemo, allowDemoMode, isSupabaseConnected } = useAuth();
  const navigate = useNavigate();

  const allowPublicAdminSignup =
    !isSupabaseConnected ||
    import.meta.env.DEV ||
    import.meta.env.VITE_ALLOW_PUBLIC_ADMIN_SIGNUP === 'true';

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setRequiresConfirmation(false);
    setLoading(true);

    try {
      const res = await login(signInEmail, signInPassword);
      if (res.success) {
        navigate('/dashboard');
      } else {
        setErrorMessage(res.error || 'Sign in failed');
        if (res.requiresEmailConfirmation) {
          setRequiresConfirmation(true);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An unexpected error occurred during sign in');
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setRequiresConfirmation(false);

    if (signUpPassword.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }

    if (signUpRole === 'staff' && !signUpAdminEmail.trim()) {
      setErrorMessage("Please enter your Driving School Admin's email to connect to their database.");
      return;
    }

    setLoading(true);

    try {
      const res = await signup(signUpEmail, signUpPassword, signUpName, signUpRole, signUpAdminEmail);
      if (res.success) {
        if (res.requiresEmailConfirmation) {
          setRequiresConfirmation(true);
          setSuccessMessage(res.message || 'Account created! Please verify your email.');
          setSignInEmail(signUpEmail);
          setSignInPassword(signUpPassword);
        } else {
          navigate('/dashboard');
        }
      } else {
        setErrorMessage(res.error || 'Failed to create account');
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'An error occurred during registration');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');
    setLoading(true);
    try {
      const res = await requestPasswordReset(forgotEmail);
      if (res.success) {
        setSuccessMessage(res.message || 'Password reset email sent!');
      } else {
        setErrorMessage(res.error || 'Failed to send reset link.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDemoAccess = (demoRole: UserRole) => {
    loginAsDemo(demoRole);
    navigate('/dashboard');
  };

  const autoConfirmSql = `UPDATE auth.users SET email_confirmed_at = now() WHERE email_confirmed_at IS NULL;`;

  const handleCopySql = () => {
    navigator.clipboard.writeText(autoConfirmSql);
    setCopiedSql(true);
    setTimeout(() => setCopiedSql(false), 2500);
  };

  return (
    <div className="min-h-screen bg-[#dde9f8] text-[#071e40] flex flex-col lg:flex-row">
      {/* Left Brand & Editorial Panel (matching Figma 00 · Staff login) */}
      <div className="lg:w-1/2 bg-[#dde9f8] px-6 py-10 sm:px-12 lg:p-[72px] flex flex-col justify-center gap-5">
        <div className="flex items-center justify-between">
          <BrandLockup />
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#042d65] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Public website</span>
          </Link>
        </div>

        <p className="text-[11px] font-bold tracking-[1.4px] uppercase text-[#042d65] mt-2">
          GEM DRIVING SCHOOL  /  PRIVATE WORKSPACE
        </p>

        <h1 className="text-[38px] sm:text-[52px] lg:text-[56px] font-bold leading-[1.18] text-[#071e40]">
          The day’s drive,
          <br />
          all in one place.
        </h1>

        <p className="text-[14px] text-[#435878] leading-[1.5] max-w-md">
          Manage lessons, follow-ups and licence renewals from the GEM team workspace.
        </p>

        <div className="pt-2">
          <span
            className={`inline-flex items-center gap-2 px-3 py-1 rounded-[6px] text-[11px] font-semibold border ${
              isSupabaseConnected
                ? 'bg-white/80 text-[#042d65] border-[#c6daf6]'
                : 'bg-[#fff0db] text-[#8a4117] border-[#f4d7ac]'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isSupabaseConnected ? 'bg-[#042d65]' : 'bg-[#8a4117]'
              }`}
            />
            {isSupabaseConnected ? 'Supabase Cloud Auth Active' : 'Local Demo Workspace Mode'}
          </span>
        </div>
      </div>

      {/* Right Sign-in Area */}
      <div className="lg:w-1/2 bg-[#f4f7fc] px-6 py-10 sm:px-12 lg:p-[72px] flex items-center justify-center flex-1">
        <div className="w-full max-w-[460px] bg-white border border-[#d5e1f0] rounded-[12px] p-6 sm:p-7 flex flex-col gap-4">
          <div>
            <h2 className="text-[20px] font-semibold text-[#071e40] leading-[1.32]">
              Sign in to DriveDesk
            </h2>
            <p className="text-[13px] text-[#435878] leading-[1.4] mt-1">
              For authorised GEM staff and administrators. Sign in with your workspace credentials.
            </p>
          </div>

          {/* Demo Role Shortcuts: only shown in local/dev/explicit demo mode */}
          {allowDemoMode && (
            <div className="flex flex-wrap gap-2.5 pb-2 border-b border-[#d5e1f0]">
              <Button variant="primary" size="sm" onClick={() => handleDemoAccess('admin')}>
                Continue as Admin
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleDemoAccess('staff')}>
                Continue as Staff
              </Button>
            </div>
          )}

          {/* Mode Tabs */}
          <div className="grid grid-cols-2 p-1 bg-[#f4f7fc] border border-[#d5e1f0] rounded-[8px]">
            <button
              type="button"
              onClick={() => {
                setActiveTab('signin');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`py-2 text-[12px] font-semibold rounded-[6px] transition cursor-pointer ${
                activeTab === 'signin' || activeTab === 'forgot'
                  ? 'bg-white text-[#071e40] border border-[#d5e1f0]'
                  : 'text-[#435878] hover:text-[#071e40]'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('signup');
                setErrorMessage('');
                setSuccessMessage('');
              }}
              className={`py-2 text-[12px] font-semibold rounded-[6px] transition cursor-pointer ${
                activeTab === 'signup'
                  ? 'bg-white text-[#071e40] border border-[#d5e1f0]'
                  : 'text-[#435878] hover:text-[#071e40]'
              }`}
            >
              Create Account
            </button>
          </div>

          {successMessage && (
            <div className="p-3 rounded-[8px] bg-[#dde9f8] border border-[#c6daf6] text-[12px] text-[#042d65] font-medium flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div className="p-3 rounded-[8px] bg-[#fde9e8] border border-[#f4c7c5] text-[12px] text-[#9d3439] font-medium flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {errorMessage.toLowerCase().includes('rate limit')
                    ? 'Supabase Email Rate Limit Exceeded'
                    : 'Authentication Notice'}
                </p>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}

          {(requiresConfirmation || errorMessage.toLowerCase().includes('rate limit')) && (
            <div className="p-3.5 rounded-[10px] bg-[#fff0db] border border-[#f4d7ac] text-[12px] text-[#8a4117] space-y-2">
              <div className="font-semibold flex items-center justify-between">
                <span>Bypass Rate Limit &amp; Auto-Confirm</span>
                <button
                  type="button"
                  onClick={() => setShowSqlHelper(!showSqlHelper)}
                  className="text-[11px] text-[#042d65] underline font-semibold cursor-pointer flex items-center gap-0.5"
                >
                  {showSqlHelper ? 'Hide SQL' : 'View Fix SQL'}
                  {showSqlHelper ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
              {showSqlHelper && (
                <div className="relative bg-[#071e40] text-white p-2.5 rounded-[8px] font-mono text-[11px] overflow-x-auto">
                  <code>{autoConfirmSql}</code>
                  <button
                    type="button"
                    onClick={handleCopySql}
                    className="absolute right-2 top-2 p-1 rounded bg-[#042d65] text-white"
                    title="Copy SQL"
                  >
                    {copiedSql ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 1: SIGN IN FORM */}
          {activeTab === 'signin' && (
            <form onSubmit={handleSignIn} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#071e40]">Work email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type="email"
                    required
                    value={signInEmail}
                    onChange={(e) => setSignInEmail(e.target.value)}
                    placeholder="kavya@drive.example"
                    className="dd-input w-full pl-9 pr-3"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[12px] font-semibold text-[#071e40]">Password</label>
                  {isSupabaseConnected && (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMessage('');
                        setSuccessMessage('');
                        setForgotEmail(signInEmail);
                        setActiveTab('forgot');
                      }}
                      className="text-[11px] font-semibold text-[#042d65] hover:underline cursor-pointer"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type={showSignInPassword ? 'text' : 'password'}
                    required
                    value={signInPassword}
                    onChange={(e) => setSignInPassword(e.target.value)}
                    placeholder="••••••••••"
                    className="dd-input w-full pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignInPassword((p) => !p)}
                    aria-label={showSignInPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 p-1 text-[#435878] hover:text-[#042d65] cursor-pointer"
                  >
                    {showSignInPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading}>
                {loading ? 'Authenticating...' : 'Sign In with Email'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </form>
          )}

          {/* TAB 3: FORGOT PASSWORD FORM */}
          {activeTab === 'forgot' && (
            <form onSubmit={handleForgotPassword} className="flex flex-col gap-3.5">
              <p className="text-[12px] text-[#435878] leading-[1.45]">
                Enter your registered work email address and we will send you a password reset link.
              </p>
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#071e40]">Registered Work Email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="kavya@drive.example"
                    className="dd-input w-full pl-9 pr-3"
                  />
                </div>
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading}>
                {loading ? 'Sending Reset Link...' : 'Send Password Reset Email'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setErrorMessage('');
                  setSuccessMessage('');
                  setActiveTab('signin');
                }}
                className="text-[12px] font-semibold text-[#042d65] hover:underline self-center cursor-pointer pt-1"
              >
                ← Back to Sign In
              </button>
            </form>
          )}

          {/* TAB 2: SIGN UP FORM */}
          {activeTab === 'signup' && (
            <form onSubmit={handleSignUp} className="flex flex-col gap-3.5">
              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#071e40]">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type="text"
                    required
                    value={signUpName}
                    onChange={(e) => setSignUpName(e.target.value)}
                    placeholder="Kavya Rao"
                    className="dd-input w-full pl-9 pr-3"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#071e40]">Work email</label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type="email"
                    required
                    value={signUpEmail}
                    onChange={(e) => setSignUpEmail(e.target.value)}
                    placeholder="owner@gymdrivingschool.in"
                    className="dd-input w-full pl-9 pr-3"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#071e40]">Password (min 8 chars)</label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 absolute left-3 top-3 text-[#435878]" />
                  <input
                    type={showSignUpPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={signUpPassword}
                    onChange={(e) => setSignUpPassword(e.target.value)}
                    placeholder="••••••••"
                    className="dd-input w-full pl-9 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSignUpPassword((p) => !p)}
                    aria-label={showSignUpPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 p-1 text-[#435878] hover:text-[#042d65] cursor-pointer"
                  >
                    {showSignUpPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[12px] font-semibold text-[#071e40]">Account Role</label>
                {allowPublicAdminSignup ? (
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSignUpRole('admin')}
                      className={`p-2.5 rounded-[8px] border text-left transition cursor-pointer ${
                        signUpRole === 'admin'
                          ? 'border-[#042d65] bg-[#dde9f8] text-[#071e40]'
                          : 'border-[#d5e1f0] bg-white text-[#435878]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[12px]">
                        <ShieldCheck className="w-3.5 h-3.5 text-[#042d65]" />
                        <span>Admin</span>
                      </div>
                      <div className="text-[10px] mt-0.5">Owner / Full access</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSignUpRole('staff')}
                      className={`p-2.5 rounded-[8px] border text-left transition cursor-pointer ${
                        signUpRole === 'staff'
                          ? 'border-[#8a4117] bg-[#fff0db] text-[#8a4117]'
                          : 'border-[#d5e1f0] bg-white text-[#435878]'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 font-semibold text-[12px]">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>Staff</span>
                      </div>
                      <div className="text-[10px] mt-0.5">Reception desk only</div>
                    </button>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-[8px] border border-[#f4d7ac] bg-[#fff0db] text-[#8a4117] text-[11px] font-medium">
                    Public registration creates a <strong>Staff</strong> account linked to your Driving School Admin&rsquo;s email.
                  </div>
                )}

                {(!allowPublicAdminSignup || signUpRole === 'staff') && (
                  <div className="mt-2 p-3 bg-[#f4f7fc] rounded-[8px] border border-[#d5e1f0] space-y-1.5">
                    <label className="block text-[11px] font-semibold text-[#071e40]">
                      Driving School Admin Email
                    </label>
                    <input
                      type="email"
                      required
                      value={signUpAdminEmail}
                      onChange={(e) => setSignUpAdminEmail(e.target.value)}
                      placeholder="admin@gymdrivingschool.in"
                      className="dd-input w-full px-3"
                    />
                  </div>
                )}
              </div>

              <Button type="submit" variant="primary" fullWidth disabled={loading}>
                {loading ? 'Creating Account...' : 'Create Account & Sign In'}
                {!loading && <ArrowRight className="w-4 h-4" />}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
