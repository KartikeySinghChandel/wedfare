import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Mail,
  Phone,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import OtpInput from '../components/OtpInput';
import QrScannerModal from '../components/QrScannerModal';
import { STORAGE_KEYS, type StudioUser } from '../data/weddings';

type AuthMode = 'login' | 'register' | 'otp-login' | 'forgot' | 'guest';
type Channel = 'phone' | 'email';
type ResetStep = 'request' | 'verify' | 'new-password' | 'done';

interface AuthPageProps {
  initialMode: AuthMode;
  onAuth: (user: StudioUser) => void;
}

function getStoredPassword(emailOrPhone: string): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.credentials);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, string>;
    return map[emailOrPhone.trim().toLowerCase()] || null;
  } catch {
    return null;
  }
}

function setStoredPassword(emailOrPhone: string, pass: string) {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.credentials);
    const map = raw ? (JSON.parse(raw) as Record<string, string>) : {};
    map[emailOrPhone.trim().toLowerCase()] = pass;
    localStorage.setItem(STORAGE_KEYS.credentials, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function generateSixDigitOtp(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export default function AuthPage({ initialMode, onAuth }: AuthPageProps) {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [channel, setChannel] = useState<Channel>('phone');

  // Common fields
  const [studioName, setStudioName] = useState('Aarav Films Studio');
  const [ownerName, setOwnerName] = useState('Aarav Sharma');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // OTP flow state
  const [resetStep, setResetStep] = useState<ResetStep>('request');
  const [otpTarget, setOtpTarget] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const [error, setError] = useState('');
  const [infoToast, setInfoToast] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfoToast('');
    setResetStep('request');
    setOtpSent(false);
    setEnteredOtp('');
  }, [initialMode]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const passwordStrength = useMemo(() => {
    let score = 0;
    if (password.length >= 6) score++;
    if (password.length >= 10) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  function finishStudioLogin(override?: Partial<StudioUser>) {
    const user: StudioUser = {
      studioName: override?.studioName || studioName || 'Aarav Films Studio',
      ownerName: override?.ownerName || ownerName || 'Studio Owner',
      email: override?.email || email || 'studio@aaravfilms.in',
      phone: override?.phone || phone || '+91 98765 43210',
      planId: 'wa-monthly',
      loggedInAt: new Date().toISOString(),
    };
    onAuth(user);
    navigate('/dashboard');
  }

  function validateTarget(raw: string, selectedChannel: Channel): string | null {
    const val = raw.trim();
    if (!val) {
      return selectedChannel === 'phone'
        ? 'Please enter your WhatsApp / mobile number.'
        : 'Please enter your Gmail or email address.';
    }
    if (selectedChannel === 'phone') {
      const digits = val.replace(/\D/g, '');
      if (digits.length < 10) return 'Enter a valid 10-digit mobile / WhatsApp number.';
    } else {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        return 'Enter a valid email address (e.g. you@gmail.com).';
      }
    }
    return null;
  }

  function triggerSendOtp(target: string, selectedChannel: Channel) {
    const err = validateTarget(target, selectedChannel);
    if (err) {
      setError(err);
      return false;
    }
    setError('');
    const code = generateSixDigitOtp();
    setGeneratedOtp(code);
    setEnteredOtp('');
    setOtpTarget(target.trim());
    setOtpSent(true);
    setCountdown(30);
    setInfoToast(
      `OTP sent via ${
        selectedChannel === 'phone' ? 'WhatsApp / SMS' : 'Gmail / Email'
      } to ${target.trim()}. Demo verification code: ${code}`
    );
    return true;
  }

  function handleLoginSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    const id = email.trim().toLowerCase();
    if (!id || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    const savedPass = getStoredPassword(id);
    if (savedPass && savedPass !== password) {
      setError('Incorrect password for this account. Use “Forgot password?” to reset via OTP.');
      return;
    }
    finishStudioLogin({ email: email.trim() });
  }

  function handleRegisterSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    if (!studioName.trim() || !email.trim() || !password) {
      setError('Please complete your studio name, email, and password.');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    setStoredPassword(email.trim(), password);
    if (phone.trim()) setStoredPassword(phone.trim(), password);
    finishStudioLogin({
      studioName: studioName.trim(),
      ownerName: ownerName.trim() || studioName.trim(),
      email: email.trim(),
      phone: phone.trim() || '+91 98765 43210',
    });
  }

  function handleOtpLoginVerify(e: React.FormEvent) {
    e.preventDefault();
    if (!otpSent) {
      triggerSendOtp(channel === 'phone' ? phone : email, channel);
      return;
    }
    if (enteredOtp !== generatedOtp) {
      setError('Invalid OTP code. Check the 6-digit code shown above and try again.');
      return;
    }
    finishStudioLogin({
      email: channel === 'email' ? otpTarget : 'studio@aaravfilms.in',
      phone: channel === 'phone' ? otpTarget : '+91 98765 43210',
    });
  }

  function handleResetRequest(e: React.FormEvent) {
    e.preventDefault();
    const ok = triggerSendOtp(channel === 'phone' ? phone : email, channel);
    if (ok) setResetStep('verify');
  }

  function handleResetVerify(e: React.FormEvent) {
    e.preventDefault();
    if (enteredOtp.length < 6) {
      setError('Please enter the complete 6-digit OTP.');
      return;
    }
    if (enteredOtp !== generatedOtp) {
      setError('That OTP doesn’t match. Double-check the code or tap Resend.');
      return;
    }
    setError('');
    setPassword('');
    setConfirmPassword('');
    setResetStep('new-password');
  }

  function handleSetNewPassword(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 6) {
      setError('Choose a password with at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setError('');
    setStoredPassword(otpTarget, password);
    setInfoToast('');
    setResetStep('done');
  }

  function handleGuestSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!otpSent) {
      triggerSendOtp(channel === 'phone' ? phone : email, channel);
      return;
    }
    if (enteredOtp !== generatedOtp) {
      setError('Invalid OTP. Please enter the 6-digit code shown above.');
      return;
    }
    navigate('/client');
  }

  const switchMode = (m: AuthMode) => {
    setMode(m);
    setError('');
    setInfoToast('');
    setOtpSent(false);
    setEnteredOtp('');
    setResetStep('request');
  };

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-[#f5f1eb]">
      {/* Minimal Header */}
      <header className="mx-auto flex max-w-[1160px] items-center justify-between px-6 py-5">
        <Link
          to="/"
          className="font-serif-display text-[32px] italic leading-none tracking-[-0.03em] text-[#f5f1eb]"
        >
          Aurelia
        </Link>
        <div className="flex items-center gap-4 text-[14px]">
          <Link to="/" className="inline-flex items-center gap-1.5 text-[#a59e94] transition hover:text-[#f5f1eb]">
            <ArrowLeft className="h-3.5 w-3.5" />
            Back home
          </Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1160px] items-center gap-10 px-6 pb-16 pt-4 lg:grid-cols-[1.05fr_0.95fr] lg:pt-8">
        {/* Left Auth Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto w-full max-w-[460px]"
        >
          <div className="rounded-[26px] border border-white/[0.09] bg-[#131318] p-7 shadow-[0_28px_70px_rgba(40,24,16,0.07)] sm:p-9">
            {/* Heading */}
            <div className="mb-6">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#d4af72]/12 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#d4af72] border border-[#d4af72]/30">
                <Sparkles className="h-3 w-3" />
                {mode === 'guest' ? 'Guest Access' : 'Studio Portal'}
              </div>
              <h1 className="font-serif-display mt-3 text-[42px] font-normal leading-[1] tracking-[-0.025em] text-[#f5f1eb]">
                {mode === 'login' && 'Studio login'}
                {mode === 'register' && 'Start your first wedding free'}
                {mode === 'otp-login' && 'Sign in with OTP'}
                {mode === 'forgot' &&
                  (resetStep === 'done'
                    ? 'Password updated'
                    : resetStep === 'new-password'
                    ? 'Set new password'
                    : resetStep === 'verify'
                    ? 'Verify OTP'
                    : 'Forgot password?')}
                {mode === 'guest' && 'Guest sign in'}
              </h1>
              <p className="mt-2 text-[14px] leading-relaxed text-[#9c958b]">
                {mode === 'login' && 'Manage weddings, auto-watermarks, Google Drive backup, and guest alerts.'}
                {mode === 'register' && 'One upload, logo watermark, Google Drive sync, and unlimited face scans.'}
                {mode === 'otp-login' && 'Receive a 6-digit OTP on your WhatsApp number or Gmail address.'}
                {mode === 'forgot' &&
                  resetStep === 'request' &&
                  'Enter your WhatsApp number or Gmail address — we’ll send a 6-digit OTP so you can reset your password.'}
                {mode === 'forgot' &&
                  resetStep === 'verify' &&
                  `We sent a 6-digit code to ${otpTarget}. Enter it below.`}
                {mode === 'forgot' &&
                  resetStep === 'new-password' &&
                  'Create a strong new password for your studio account.'}
                {mode === 'forgot' &&
                  resetStep === 'done' &&
                  'Your password has been securely updated. You can now sign in.'}
                {mode === 'guest' && 'Access your saved wedding photos and heart selections from any device.'}
              </p>
            </div>

            {/* Demo OTP Toast */}
            <AnimatePresence>
              {infoToast && (
                <motion.div
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  className="mb-5 rounded-2xl border border-[#d4af72]/35 bg-[#1a1712] px-4 py-3 text-[13px] leading-relaxed text-[#edd4a6]"
                >
                  <div className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#d4af72]" />
                    <span>{infoToast}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {error && (
              <div className="mb-5 rounded-xl border border-[#f2d0cc] bg-[#fdf4f3] px-4 py-2.5 text-[13px] font-medium text-[#b4392e]">
                {error}
              </div>
            )}

            <AnimatePresence mode="wait">
              {/* LOGIN */}
              {mode === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleLoginSubmit}
                  className="space-y-4"
                >
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Email or Gmail
                    </label>
                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39d96]" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@studio.com"
                        className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] pl-10 pr-4 text-[14.5px] outline-none transition focus:border-[#d4af72] focus:bg-[#131318]"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <label className="text-[12.5px] font-semibold text-[#d4cdc3]">Password</label>
                      <button
                        type="button"
                        onClick={() => switchMode('forgot')}
                        className="text-[12.5px] font-semibold text-[#d4af72] transition hover:text-[#edd4a6] cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    </div>
                    <div className="relative">
                      <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39d96]" />
                      <input
                        type={showPass ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] pl-10 pr-11 text-[14.5px] outline-none transition focus:border-[#d4af72] focus:bg-[#131318]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPass((s) => !s)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#8d867b] hover:text-[#f5f1eb] cursor-pointer"
                        aria-label="Toggle password visibility"
                      >
                        {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(27,27,27,0.16)] transition hover:brightness-110 cursor-pointer"
                  >
                    Login <ArrowRight className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => switchMode('otp-login')}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-[#131318] text-[14px] font-semibold text-[#edd4a6] transition hover:bg-[#101015] cursor-pointer"
                  >
                    <Smartphone className="h-4 w-4 text-[#d4af72]" />
                    Login with WhatsApp / Email OTP
                  </button>

                  <div className="border-t border-white/[0.08] pt-4 text-center text-[13.5px] text-[#9c958b]">
                    New here?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-[#edd4a6] underline underline-offset-4 cursor-pointer"
                    >
                      Create a free account
                    </button>
                  </div>
                </motion.form>
              )}

              {/* REGISTER */}
              {mode === 'register' && (
                <motion.form
                  key="register"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleRegisterSubmit}
                  className="space-y-3.5"
                >
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Studio name
                    </label>
                    <input
                      type="text"
                      required
                      value={studioName}
                      onChange={(e) => setStudioName(e.target.value)}
                      placeholder="Aarav Films Studio"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                        Your name
                      </label>
                      <input
                        type="text"
                        required
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="Aarav Sharma"
                        className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                        WhatsApp number
                      </label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="98765 43210"
                        className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Email / Gmail
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Create password
                    </label>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 6 characters"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
                  >
                    Create free studio account <ArrowRight className="h-4 w-4" />
                  </button>
                  <p className="text-center text-[13px] text-[#9c958b]">
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-[#edd4a6] underline underline-offset-4 cursor-pointer"
                    >
                      Login
                    </button>
                  </p>
                </motion.form>
              )}

              {/* FORGOT PASSWORD (MULTI-STEP OTP ON PHONE OR GMAIL) */}
              {mode === 'forgot' && (
                <motion.div
                  key={`forgot-${resetStep}`}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {resetStep === 'request' && (
                    <form onSubmit={handleResetRequest} className="space-y-4">
                      {/* Channel Toggle */}
                      <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#131318]/[0.07] p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setChannel('phone');
                            setError('');
                          }}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                            channel === 'phone'
                              ? 'bg-[#131318] text-[#f5f1eb] shadow-sm'
                              : 'text-[#a59e94] hover:text-[#f5f1eb]'
                          }`}
                        >
                          <Phone className="h-3.5 w-3.5" />
                          Phone / WhatsApp
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setChannel('email');
                            setError('');
                          }}
                          className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                            channel === 'email'
                              ? 'bg-[#131318] text-[#f5f1eb] shadow-sm'
                              : 'text-[#a59e94] hover:text-[#f5f1eb]'
                          }`}
                        >
                          <Mail className="h-3.5 w-3.5" />
                          Gmail / Email
                        </button>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-semibold text-[#d4cdc3]">
                          {channel === 'phone'
                            ? 'Registered WhatsApp / Mobile number'
                            : 'Registered Gmail / Email address'}
                        </label>
                        <input
                          type={channel === 'phone' ? 'tel' : 'email'}
                          required
                          autoFocus
                          value={channel === 'phone' ? phone : email}
                          onChange={(e) =>
                            channel === 'phone'
                              ? setPhone(e.target.value)
                              : setEmail(e.target.value)
                          }
                          placeholder={
                            channel === 'phone' ? '98765 43210' : 'you@gmail.com'
                          }
                          className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14.5px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
                      >
                        Send OTP <ArrowRight className="h-4 w-4" />
                      </button>

                      <p className="border-t border-white/[0.08] pt-4 text-center text-[13.5px] text-[#9c958b]">
                        Remembered your password?{' '}
                        <button
                          type="button"
                          onClick={() => switchMode('login')}
                          className="font-semibold text-[#edd4a6] underline underline-offset-4 cursor-pointer"
                        >
                          Login
                        </button>
                      </p>
                    </form>
                  )}

                  {resetStep === 'verify' && (
                    <form onSubmit={handleResetVerify} className="space-y-4">
                      <div>
                        <label className="mb-2 block text-[12.5px] font-semibold text-[#d4cdc3]">
                          Enter 6-digit OTP
                        </label>
                        <OtpInput value={enteredOtp} onChange={setEnteredOtp} />
                      </div>

                      <button
                        type="submit"
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
                      >
                        Verify OTP <ArrowRight className="h-4 w-4" />
                      </button>

                      <div className="flex items-center justify-between text-[13px] text-[#9c958b]">
                        <button
                          type="button"
                          onClick={() => setResetStep('request')}
                          className="hover:text-[#f5f1eb] cursor-pointer"
                        >
                          Change {channel === 'phone' ? 'number' : 'email'}
                        </button>
                        <button
                          type="button"
                          disabled={countdown > 0}
                          onClick={() => triggerSendOtp(otpTarget, channel)}
                          className="font-semibold text-[#edd4a6] disabled:text-[#a8a29b] cursor-pointer disabled:cursor-not-allowed"
                        >
                          {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
                        </button>
                      </div>
                    </form>
                  )}

                  {resetStep === 'new-password' && (
                    <form onSubmit={handleSetNewPassword} className="space-y-4">
                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-semibold text-[#d4cdc3]">
                          New password
                        </label>
                        <input
                          type="password"
                          required
                          autoFocus
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Create a strong password"
                          className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14.5px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                        />
                        {/* Strength bar */}
                        <div className="mt-2 flex gap-1">
                          {[1, 2, 3, 4].map((lvl) => (
                            <span
                              key={lvl}
                              className={`h-1 flex-1 rounded-full transition ${
                                passwordStrength >= lvl
                                  ? passwordStrength >= 3
                                    ? 'bg-emerald-500'
                                    : 'bg-amber-500'
                                  : 'bg-white/[0.08]'
                              }`}
                            />
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[12.5px] font-semibold text-[#d4cdc3]">
                          Confirm new password
                        </label>
                        <input
                          type="password"
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Re-enter your new password"
                          className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14.5px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                        />
                      </div>

                      <button
                        type="submit"
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
                      >
                        Save new password <ArrowRight className="h-4 w-4" />
                      </button>
                    </form>
                  )}

                  {resetStep === 'done' && (
                    <div className="space-y-4 text-center">
                      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                        <CheckCircle2 className="h-7 w-7" />
                      </div>
                      <p className="text-[14px] text-[#a59e94]">
                        Your password for <strong className="text-[#f5f1eb]">{otpTarget}</strong> has been updated.
                      </p>
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
                      >
                        Back to Login <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </motion.div>
              )}

              {/* OTP LOGIN & GUEST LOGIN */}
              {(mode === 'otp-login' || mode === 'guest') && (
                <motion.form
                  key={mode}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={mode === 'otp-login' ? handleOtpLoginVerify : handleGuestSubmit}
                  className="space-y-4"
                >
                  <div className="grid grid-cols-2 gap-1.5 rounded-full bg-[#131318]/[0.07] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        setChannel('phone');
                        setOtpSent(false);
                        setError('');
                      }}
                      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                        channel === 'phone'
                          ? 'bg-[#131318] text-[#f5f1eb] shadow-sm'
                          : 'text-[#a59e94] hover:text-[#f5f1eb]'
                      }`}
                    >
                      <Phone className="h-3.5 w-3.5" />
                      WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setChannel('email');
                        setOtpSent(false);
                        setError('');
                      }}
                      className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full text-[13px] font-semibold transition cursor-pointer ${
                        channel === 'email'
                          ? 'bg-[#131318] text-[#f5f1eb] shadow-sm'
                          : 'text-[#a59e94] hover:text-[#f5f1eb]'
                      }`}
                    >
                      <Mail className="h-3.5 w-3.5" />
                      Gmail / Email
                    </button>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      {channel === 'phone' ? 'WhatsApp number' : 'Email / Gmail'}
                    </label>
                    <input
                      type={channel === 'phone' ? 'tel' : 'email'}
                      required
                      value={channel === 'phone' ? phone : email}
                      onChange={(e) =>
                        channel === 'phone'
                          ? setPhone(e.target.value)
                          : setEmail(e.target.value)
                      }
                      placeholder={
                        channel === 'phone' ? '98765 43210' : 'you@gmail.com'
                      }
                      className="h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-4 text-[14.5px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                    />
                  </div>

                  {otpSent && (
                    <div>
                      <label className="mb-2 block text-[12.5px] font-semibold text-[#d4cdc3]">
                        Enter 6-digit OTP
                      </label>
                      <OtpInput value={enteredOtp} onChange={setEnteredOtp} />
                    </div>
                  )}

                  <button
                    type="submit"
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[15px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
                  >
                    {otpSent ? 'Verify & Continue' : 'Send OTP'} <ArrowRight className="h-4 w-4" />
                  </button>

                  {mode === 'otp-login' && (
                    <p className="border-t border-white/[0.08] pt-4 text-center text-[13.5px] text-[#9c958b]">
                      Prefer password?{' '}
                      <button
                        type="button"
                        onClick={() => switchMode('login')}
                        className="font-semibold text-[#edd4a6] underline underline-offset-4 cursor-pointer"
                      >
                        Login with password
                      </button>
                    </p>
                  )}
                </motion.form>
              )}
            </AnimatePresence>

            {/* Direct QR Code Scan Entry */}
            <div className="mt-5 border-t border-white/[0.08] pt-5">
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="flex h-11 w-full items-center justify-center gap-2 rounded-full border border-[#d4af72]/40 bg-[#d4af72]/10 text-[13.5px] font-semibold text-[#edd4a6] transition hover:bg-[#d4af72]/20 cursor-pointer"
              >
                <QrCode className="h-4 w-4 text-[#d4af72]" />
                Scan QR Code to Enter Gallery
              </button>
            </div>
          </div>
        </motion.div>

        {/* Right Luxury Visual Panel */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.12 }}
          className="relative hidden overflow-hidden rounded-[28px] border border-white/[0.09] bg-[#141414] shadow-[0_32px_80px_rgba(32,18,10,0.14)] lg:block lg:h-[620px]"
        >
          <img
            src="/images/wedding-hero-1.png"
            alt="Luxury wedding client portrait"
            className="h-full w-full object-cover opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/10" />

          {/* Floating mini preview card */}
          <motion.div
            animate={{ y: [0, -8, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-6 top-6 flex items-center gap-3 rounded-2xl border border-white/20 bg-[#131318]/15 px-4 py-3 text-white backdrop-blur-md"
          >
            <img
              src="/images/wedding-hero-2.png"
              alt="Client match"
              className="h-10 w-10 rounded-full border-2 border-white object-cover"
            />
            <div>
              <p className="text-[12px] font-semibold">AI Face Match Active</p>
              <p className="text-[11px] text-white/75">Unlimited guest scans</p>
            </div>
          </motion.div>

          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="font-serif-display text-[36px] italic leading-[1.08]">
              “Upload once, brand every frame, and let every guest find their own memories in one selfie.”
            </p>
            <div className="mt-4 flex items-center justify-between text-[13px] text-white/80">
              <span>Anvi & Kabir · Udaipur Palace</span>
              <span className="rounded-full border border-white/25 bg-[#131318]/10 px-3 py-1 backdrop-blur-sm">
                184 photos · Drive synced
              </span>
            </div>
          </div>
        </motion.div>
      </main>
      <QrScannerModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
