import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, Lock, Sparkles } from 'lucide-react';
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
  onUnlocked: () => void;
  onLogout: () => void;
}

export default function InstagramFollowGateScreen({
  igGate,
  userName,
  onUnlocked,
  onLogout,
}: InstagramFollowGateScreenProps) {
  const [clickedFollow, setClickedFollow] = useState(false);
  const handle = (igGate.username || 'yourstudio').replace(/^@/, '');

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fbfaf8] px-5 py-12 text-[#1a1a1a]">
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-[460px] rounded-[28px] border border-[#efeae6] bg-white p-8 text-center shadow-[0_32px_80px_rgba(40,24,16,0.09)] sm:p-10"
      >
        <div className="inline-flex items-center gap-1.5 rounded-full border border-[#efe2cf] bg-[#fff8f0] px-3 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#9f7942]">
          <Sparkles className="h-3 w-3" />
          One Quick Step
        </div>

        <div className="mx-auto mt-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-tr from-[#f58529] via-[#dd2a7b] to-[#8134af] text-white shadow-lg">
          <IgIcon className="h-8 w-8" />
        </div>

        <h1 className="font-serif-display mt-5 text-[42px] font-normal leading-[1] tracking-[-0.025em] text-[#141414]">
          Follow us to continue
        </h1>
        <p className="mt-3 text-[14.5px] leading-relaxed text-[#6f6a64]">
          Welcome{userName ? `, ${userName}` : ''}! Before proceeding to your dashboard, please follow{' '}
          <strong className="text-[#141414]">@{handle}</strong> on Instagram.
        </p>

        <div className="mt-6 space-y-3">
          <a
            href={`https://instagram.com/${handle}`}
            target="_blank"
            rel="noreferrer"
            onClick={() => setClickedFollow(true)}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f58529] via-[#dd2a7b] to-[#8134af] text-[14.5px] font-semibold text-white shadow-md transition hover:opacity-95"
          >
            <IgIcon className="h-4 w-4" />
            {clickedFollow ? `Opened @${handle} — Follow on Instagram` : `Follow @${handle} on Instagram`}
          </a>

          <button
            type="button"
            disabled={!clickedFollow}
            onClick={onUnlocked}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-[#141414] text-[14.5px] font-semibold text-white transition hover:bg-[#2c2c2c] disabled:bg-[#e9e4de] disabled:text-[#9c958d] cursor-pointer disabled:cursor-not-allowed"
          >
            {clickedFollow ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                I’ve Followed — Proceed to Dashboard
                <ArrowRight className="h-4 w-4" />
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Click “Follow” above to unlock
              </>
            )}
          </button>
        </div>

        <p className="mt-5 text-[12px] text-[#8a847c]">
          Once you tap Follow on Instagram, return here and click Proceed.
        </p>

        <button
          type="button"
          onClick={onLogout}
          className="mt-4 text-[12.5px] font-medium text-[#8a847c] underline underline-offset-4 hover:text-[#141414] cursor-pointer"
        >
          Sign out
        </button>
      </motion.div>
    </div>
  );
}
