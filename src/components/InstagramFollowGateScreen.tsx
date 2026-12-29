import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { InstagramGateSettings } from '../data/weddings';

function IgIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface InstagramFollowGateScreenProps {
  igGate: InstagramGateSettings;
  userName?: string;
  targetLabel?: string;
  onUnlocked: (followerHandle?: string) => void;
  embedded?: boolean;
}

export default function InstagramFollowGateScreen({
  igGate,
  userName,
  targetLabel = 'your photos',
  onUnlocked,
  embedded = false,
}: InstagramFollowGateScreenProps) {
  const [clickedFollow, setClickedFollow] = useState(false);
  const [followerHandle, setFollowerHandle] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState('');

  const handle = (igGate.username || 'yourstudio').replace(/^@/, '');
  const cleanFollower = followerHandle.replace(/^@/, '').trim();
  const canProceed = clickedFollow && cleanFollower.length >= 3 && confirmed;

  function handleProceed() {
    if (!clickedFollow) {
      setError(`First tap "Follow @${handle} on Instagram" above.`);
      return;
    }
    if (cleanFollower.length < 3) {
      setError('Enter your Instagram username so we can record your follow.');
      return;
    }
    if (!confirmed) {
      setError(`Please confirm that you followed @${handle} on Instagram.`);
      return;
    }
    setError('');
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      onUnlocked(cleanFollower);
    }, 650);
  }

  const card = (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="w-full max-w-[460px] rounded-[28px] border border-white/[0.09] bg-[#131318] p-7 text-center shadow-[0_32px_80px_rgba(40,24,16,0.09)] sm:p-9"
    >
      <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af72]/30 bg-[#d4af72]/12 px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#d4af72]">
        <Sparkles className="h-3 w-3" />
        Required Step
      </div>

      <div className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-lg">
        <IgIcon className="h-8 w-8" />
      </div>

      <h2 className="font-serif-display mt-5 text-[40px] font-normal leading-[1] tracking-[-0.025em] text-[#f5f1eb]">
        Follow us to continue
      </h2>
      <p className="mt-2.5 text-[14px] leading-relaxed text-[#a59e94]">
        {userName ? `Welcome, ${userName}! ` : ''}Before viewing {targetLabel}, you must follow{' '}
        <strong className="text-[#f5f1eb]">@{handle}</strong> on Instagram.
      </p>

      <div className="mt-6 space-y-3 text-left">
        {/* Step 1: Open Instagram & Follow */}
        <a
          href={`https://instagram.com/${handle}`}
          target="_blank"
          rel="noreferrer"
          onClick={() => {
            setClickedFollow(true);
            setError('');
          }}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] text-[14.5px] font-semibold text-white shadow-md transition hover:opacity-95"
        >
          <IgIcon className="h-4 w-4" />
          {clickedFollow
            ? `1. Opened @${handle} — Tap Follow ✓`
            : `1. Follow @${handle} on Instagram`}
        </a>

        {/* Step 2: Enter their handle */}
        <div className="rounded-2xl border border-white/[0.09] bg-[#101015] p-3.5 space-y-2.5">
          <label className="block text-[12px] font-semibold text-[#b8b0a5]">
            2. Your Instagram username (to confirm)
          </label>
          <input
            type="text"
            disabled={!clickedFollow}
            value={followerHandle}
            onChange={(e) => {
              setFollowerHandle(e.target.value);
              setError('');
            }}
            placeholder="@your_instagram_id"
            className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#131318] px-3.5 text-[13.5px] outline-none focus:border-[#d4af72] disabled:bg-white/[0.05] disabled:text-[#a39d96]"
          />

          <label className="flex cursor-pointer items-start gap-2.5 text-[12.5px] leading-snug text-[#b8b0a5]">
            <input
              type="checkbox"
              disabled={!clickedFollow}
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                setError('');
              }}
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#d4af72] disabled:opacity-40"
            />
            <span>
              I confirm that I have followed <strong>@{handle}</strong> on Instagram.
            </span>
          </label>
        </div>

        {error && (
          <p className="text-center text-[12.5px] font-medium text-[#b4392e]">{error}</p>
        )}

        {/* Step 3: Unlock */}
        <button
          type="button"
          disabled={!canProceed || verifying}
          onClick={handleProceed}
          className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[14.5px] font-semibold text-white transition hover:brightness-110 disabled:bg-white/[0.08] disabled:text-[#9c958d] cursor-pointer disabled:cursor-not-allowed"
        >
          {verifying ? (
            <>Verifying follow…</>
          ) : canProceed ? (
            <>
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              Unlock {targetLabel}
              <ArrowRight className="h-4 w-4" />
            </>
          ) : (
            <>
              <Lock className="h-4 w-4" />
              Complete steps above to unlock
            </>
          )}
        </button>
      </div>

      {!embedded && (
        <Link
          to="/"
          className="mt-5 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#8d867b] hover:text-[#f5f1eb]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to home
        </Link>
      )}
    </motion.div>
  );

  if (embedded) {
    return <div className="mx-auto mt-8 flex justify-center">{card}</div>;
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0b0e] px-5 py-12 text-[#f5f1eb]">
      {card}
    </div>
  );
}
