import { useMemo, useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
  CheckCircle2,
  ExternalLink,
  HardDrive,
  Heart,
  Lock,
  QrCode,
  ScanFace,
  Sparkles,
  Unlock,
} from 'lucide-react';
import ClientQrModal from '../components/studio/ClientQrModal';

function IgIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}
import { Link, useParams } from 'react-router-dom';
import type {
  InstagramGateSettings,
  WatermarkSettings,
  WeddingRecord,
} from '../data/weddings';

interface GuestAlbumPageProps {
  weddings: WeddingRecord[];
  watermark: WatermarkSettings;
  igGate: InstagramGateSettings;
  onToggleLike: (weddingId: string, photoId: string) => void;
}

export default function GuestAlbumPage({
  weddings,
  watermark,
  igGate,
  onToggleLike,
}: GuestAlbumPageProps) {
  const { code = '' } = useParams();
  const wedding = useMemo(
    () =>
      weddings.find((w) => w.code.toUpperCase() === code.toUpperCase()) ||
      weddings[0],
    [weddings, code]
  );

  const [mode, setMode] = useState<'all' | 'matched' | 'liked'>('all');
  const [scanning, setScanning] = useState(false);
  const [matchedReady, setMatchedReady] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [pinError, setPinError] = useState('');
  const [followedIg, setFollowedIg] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);

  const showIgGate = igGate.enabled && !followedIg;
  const cover = wedding.coverDesign;

  function runSelfieScan() {
    setScanning(true);
    setMatchedReady(false);
    setTimeout(() => {
      setScanning(false);
      setMatchedReady(true);
      setMode('matched');
    }, 1800);
  }

  function handleFileSelfie(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) runSelfieScan();
  }

  function handlePinUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput.trim() === wedding.pin) {
      setPinUnlocked(true);
      setPinOpen(false);
      setPinError('');
      setMode('all');
    } else {
      setPinError(`Incorrect PIN. Try demo PIN: ${wedding.pin}`);
    }
  }

  const visiblePhotos = wedding.photos.filter((p) => {
    if (mode === 'liked') return p.liked;
    if (mode === 'matched') return p.guestIds.includes('me');
    return true;
  });

  const coverTextClass =
    cover?.theme === 'minimal'
      ? 'text-[#141414]'
      : cover?.textColor === 'gold'
      ? 'text-[#f0cf99]'
      : cover?.textColor === 'ivory'
      ? 'text-[#fbf6ee]'
      : 'text-white';

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#1a1a1a]">
      <header className="sticky top-0 z-30 border-b border-[#efeae6] bg-[#fbfaf8]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#5e5954] hover:text-[#141414]"
          >
            <ArrowLeft className="h-4 w-4" />
            WedFace
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e3d2b9] bg-[#fff8f0] px-3 py-1 text-[12px] font-semibold text-[#7a5c28] hover:bg-[#f7ead6] cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              QR Card
            </button>
            <span className="rounded-full border border-[#e6e1db] bg-white px-3.5 py-1 text-[12px] font-semibold tracking-[0.08em] text-[#1b1b1b]">
              {wedding.code}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 pb-20 pt-8">
        {/* Custom Designed Album Cover Page */}
        <div
          className={`relative overflow-hidden rounded-[26px] border border-[#efeae6] shadow-[0_28px_70px_rgba(32,18,10,0.12)] ${
            cover?.theme === 'framed' ? 'bg-[#f6f0e6] p-3.5' : 'bg-[#141414]'
          }`}
        >
          <div className="relative overflow-hidden rounded-[20px]">
            <img
              src={wedding.coverImage}
              alt={wedding.couple}
              className="h-[300px] w-full object-cover sm:h-[380px]"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  cover?.theme === 'minimal'
                    ? `linear-gradient(to top, rgba(251,250,248,0.92) 10%, rgba(0,0,0,${
                        (cover?.overlayOpacity ?? 0.4) * 0.25
                      }))`
                    : `rgba(0,0,0,${cover?.overlayOpacity ?? 0.45})`,
              }}
            />
            <div
              style={{ fontFamily: `"${cover?.font || 'Instrument Serif'}", Georgia, serif` }}
              className={`absolute inset-0 flex flex-col justify-end p-6 sm:p-10 ${
                cover?.theme === 'cinematic' || cover?.theme === 'framed'
                  ? 'items-center justify-center text-center'
                  : 'items-start text-left'
              } ${coverTextClass}`}
            >
              <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.26em] opacity-85">
                {cover?.dateLine || `${wedding.city} · ${wedding.date}`}
              </p>
              <h1 className="mt-1.5 text-[clamp(40px,6.5vw,70px)] font-normal leading-none">
                {cover?.title || wedding.couple}
              </h1>
              <p className="mt-1.5 text-[17px] italic opacity-90">
                {cover?.subtitle || `${wedding.photoCount} curated memories`}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5 font-sans">
                <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-5 text-[14px] font-semibold text-[#141414] shadow-sm transition hover:bg-[#f4f0ec]">
                  <ScanFace className="h-4 w-4 text-[#a88248]" />
                  Find with selfie
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    onChange={handleFileSelfie}
                    className="hidden"
                  />
                </label>
                <button
                  type="button"
                  onClick={runSelfieScan}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13.5px] font-semibold text-white backdrop-blur-md hover:bg-black/55 cursor-pointer"
                >
                  <Camera className="h-4 w-4" />
                  Demo face scan
                </button>
                <button
                  type="button"
                  onClick={() => setPinOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13.5px] font-semibold text-white backdrop-blur-md hover:bg-black/55 cursor-pointer"
                >
                  {pinUnlocked ? (
                    <>
                      <Unlock className="h-4 w-4 text-emerald-400" />
                      Unlocked
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      Couple PIN
                    </>
                  )}
                </button>
                {wedding.driveLink && (
                  <a
                    href={wedding.driveLink}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-11 items-center gap-2 rounded-full border border-white/30 bg-black/35 px-4 text-[13.5px] font-semibold text-white backdrop-blur-md hover:bg-black/55"
                  >
                    <HardDrive className="h-4 w-4 text-[#e8c896]" />
                    Google Drive
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Instagram Follow Gate */}
        <AnimatePresence>
          {showIgGate && (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto mt-8 max-w-lg rounded-[24px] border border-[#efeae6] bg-white p-8 text-center shadow-[0_24px_60px_rgba(40,24,16,0.08)]"
            >
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-md">
                <IgIcon className="h-7 w-7" />
              </div>
              <h2 className="font-serif-display mt-4 text-[34px] leading-tight text-[#141414]">
                Follow to unlock photos
              </h2>
              <p className="mt-2 text-[14px] text-[#6f6a64]">
                Please follow <strong className="text-[#141414]">@{igGate.username}</strong> on Instagram to view and download the wedding gallery.
              </p>
              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={`https://instagram.com/${igGate.username}`}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => setFollowedIg(true)}
                  className="inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#141414] text-[14px] font-semibold text-white hover:bg-[#2c2c2c]"
                >
                  <IgIcon className="h-4 w-4" />
                  Follow @{igGate.username}
                </a>
                <button
                  type="button"
                  onClick={() => setFollowedIg(true)}
                  className="h-12 rounded-full border border-[#e6e1db] px-5 text-[13.5px] font-semibold text-[#5e5954] cursor-pointer"
                >
                  I followed
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Gallery (hidden while IG gate is active) */}
        {!showIgGate && (
          <>
            <AnimatePresence>
              {scanning && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="mt-6 flex items-center justify-center gap-4 rounded-2xl border border-[#e7d6ba] bg-[#fffaf2] p-5 text-[#6b4f21]"
                >
                  <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#a88248]">
                    <ScanFace className="h-6 w-6 text-[#a88248]" />
                    <span className="animate-scanline absolute left-0 right-0 h-[2px] bg-[#a88248]" />
                  </div>
                  <div>
                    <p className="font-semibold">Scanning {wedding.photoCount} wedding photos…</p>
                    <p className="text-[13px] opacity-80">Matching facial landmarks with unlimited WedFace AI.</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {matchedReady && !scanning && (
              <div className="mt-6 flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-[13.5px] font-medium text-emerald-800">
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  Matched {wedding.photos.filter((p) => p.guestIds.includes('me')).length} photos featuring you!
                </span>
              </div>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'all' as const, label: `All Photos (${wedding.photos.length})` },
                  {
                    id: 'matched' as const,
                    label: `My Selfie Matches (${wedding.photos.filter((p) => p.guestIds.includes('me')).length})`,
                  },
                  {
                    id: 'liked' as const,
                    label: `Hearted (${wedding.photos.filter((p) => p.liked).length})`,
                  },
                ].map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setMode(t.id)}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition cursor-pointer ${
                      mode === t.id
                        ? 'bg-[#1b1b1b] text-white'
                        : 'border border-[#e6e1db] bg-white text-[#5e5954] hover:bg-[#f6f3ef]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#7a746c]">
                <Sparkles className="h-3.5 w-3.5 text-[#a88248]" />
                No account needed · Tap heart to select photos
              </span>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visiblePhotos.map((photo) => (
                <motion.article
                  key={photo.id}
                  layout
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="group relative overflow-hidden rounded-2xl border border-[#efeae6] bg-white shadow-[0_14px_34px_rgba(40,24,16,0.05)]"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-[#141414]">
                    <img
                      src={photo.src}
                      alt={photo.title}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                    />
                    {/* Exact dragged studio logo watermark */}
                    <div
                      style={{
                        left: `${watermark.xPct ?? 84}%`,
                        top: `${watermark.yPct ?? 84}%`,
                        opacity: watermark.opacity * 0.9,
                        transform: `translate(-50%, -50%) scale(${watermark.scale})`,
                      }}
                      className="pointer-events-none absolute text-white drop-shadow"
                    >
                      {watermark.customLogoDataUrl ? (
                        <img
                          src={watermark.customLogoDataUrl}
                          alt="Studio logo"
                          className="max-h-10 max-w-[100px] brightness-0 invert object-contain"
                        />
                      ) : (
                        <span className="whitespace-nowrap text-[10px] font-semibold tracking-[0.22em]">
                          {watermark.studioName}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => onToggleLike(wedding.id, photo.id)}
                      aria-label="Heart photo"
                      className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
                        photo.liked
                          ? 'bg-rose-500 text-white shadow-md'
                          : 'bg-black/35 text-white hover:bg-black/55'
                      }`}
                    >
                      <Heart className={`h-4 w-4 ${photo.liked ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#1a1a1a]">{photo.title}</h3>
                      <p className="text-[12px] text-[#8a847c]">{photo.eventTag}</p>
                    </div>
                    <span className="rounded-full bg-[#faf8f6] px-2.5 py-1 text-[11px] font-medium text-[#6f6a64]">
                      {photo.timestamp}
                    </span>
                  </div>
                </motion.article>
              ))}
            </div>
          </>
        )}
      </main>

      {/* Couple PIN Modal */}
      <AnimatePresence>
        {pinOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onSubmit={handlePinUnlock}
              className="w-full max-w-[380px] rounded-[24px] border border-[#efeae6] bg-white p-6 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#fff8f0] text-[#9f7942]">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="font-serif-display mt-3 text-[32px] leading-none text-[#141414]">
                Enter Couple PIN
              </h2>
              <p className="mt-2 text-[13.5px] text-[#7a746c]">
                Unlock the complete high-resolution wedding album.
              </p>
              <input
                type="password"
                maxLength={6}
                autoFocus
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="••••"
                className="mt-4 h-12 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] text-center text-xl font-semibold tracking-[0.35em] outline-none focus:border-[#1b1b1b]"
              />
              {pinError && <p className="mt-2 text-[12.5px] font-medium text-[#b4392e]">{pinError}</p>}
              <p className="mt-2 text-[11.5px] text-[#8a847c]">Demo PIN: {wedding.pin}</p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPinOpen(false)}
                  className="h-11 flex-1 rounded-full border border-[#e6e1db] text-[14px] font-semibold text-[#5e5954] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 flex-1 rounded-full bg-[#1b1b1b] text-[14px] font-semibold text-white cursor-pointer"
                >
                  Unlock
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
      <ClientQrModal
        open={qrOpen}
        wedding={wedding}
        studioName={watermark.studioName}
        onClose={() => setQrOpen(false)}
      />
    </div>
  );
}
