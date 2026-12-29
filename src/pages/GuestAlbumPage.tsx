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
import InstagramFollowGateScreen from '../components/InstagramFollowGateScreen';
import { Link, useParams, useSearchParams } from 'react-router-dom';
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
  const [searchParams] = useSearchParams();
  const wedding = useMemo(
    () =>
      weddings.find((w) => w.code.toUpperCase() === code.toUpperCase()) ||
      weddings[0],
    [weddings, code]
  );

  const urlPin = (searchParams.get('pin') || '').trim();
  const [mode, setMode] = useState<'all' | 'matched' | 'liked'>('all');
  const [scanning, setScanning] = useState(false);
  const [matchedReady, setMatchedReady] = useState(false);
  const [pinOpen, setPinOpen] = useState(false);
  const [pinInput, setPinInput] = useState(urlPin);
  const [pinUnlocked, setPinUnlocked] = useState(() => Boolean(urlPin && urlPin === wedding.pin));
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
      ? 'text-[#f5f1eb]'
      : cover?.textColor === 'gold'
      ? 'text-[#f0cf99]'
      : cover?.textColor === 'ivory'
      ? 'text-[#fbf6ee]'
      : 'text-white';

  return (
    <div className="min-h-screen bg-[#0b0b0e] text-[#f5f1eb]">
      <header className="sticky top-0 z-30 border-b border-white/[0.09] bg-[#0b0b0e]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[14px] font-medium text-[#b8b0a5] hover:text-[#f5f1eb]"
          >
            <ArrowLeft className="h-4 w-4" />
            Aurelia
          </Link>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af72]/35 bg-[#d4af72]/12 px-3 py-1 text-[12px] font-semibold text-[#edd4a6] hover:bg-[#d4af72]/20 cursor-pointer"
            >
              <QrCode className="h-3.5 w-3.5" />
              QR Card
            </button>
            <span className="rounded-full border border-white/[0.12] bg-[#131318] px-3.5 py-1 text-[12px] font-semibold tracking-[0.08em] text-[#edd4a6]">
              {wedding.code}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1160px] px-6 pb-20 pt-8">
        {/* Custom Designed Album Cover Page */}
        <div
          className={`relative overflow-hidden rounded-[26px] border border-white/[0.09] shadow-[0_28px_70px_rgba(32,18,10,0.12)] ${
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
                <label className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-[#131318] px-5 text-[14px] font-semibold text-[#f5f1eb] shadow-sm transition hover:bg-white/[0.07]">
                  <ScanFace className="h-4 w-4 text-[#d4af72]" />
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
                {wedding.driveLink && wedding.allowDownload && (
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
                {!wedding.allowDownload && (
                  <span className="inline-flex h-11 items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-4 text-[12.5px] font-semibold text-white/90 backdrop-blur-md">
                    <Lock className="h-3.5 w-3.5 text-[#f0cf99]" />
                    View only (Downloads locked)
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Strict Compulsory Instagram Follow Gate */}
        {showIgGate && (
          <InstagramFollowGateScreen
            igGate={igGate}
            targetLabel="the wedding photos"
            embedded
            onUnlocked={() => setFollowedIg(true)}
          />
        )}

        {/* Gallery (hidden while IG gate is active) */}
        {!showIgGate && (
          <>
            <AnimatePresence>
              {scanning && (
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  className="mt-6 flex items-center justify-center gap-4 rounded-2xl border border-[#d4af72]/35 bg-[#1a1712] p-5 text-[#edd4a6]"
                >
                  <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border-2 border-[#a88248]">
                    <ScanFace className="h-6 w-6 text-[#d4af72]" />
                    <span className="animate-scanline absolute left-0 right-0 h-[2px] bg-[#a88248]" />
                  </div>
                  <div>
                    <p className="font-semibold">Scanning {wedding.photoCount} wedding photos…</p>
                    <p className="text-[13px] opacity-80">Matching facial landmarks with unlimited Aurelia AI.</p>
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
                        ? 'bg-[#d4af72] text-[#0b0b0e]'
                        : 'border border-white/[0.12] bg-[#131318] text-[#b8b0a5] hover:bg-white/[0.06]'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="inline-flex items-center gap-1.5 text-[12.5px] text-[#9c958b]">
                <Sparkles className="h-3.5 w-3.5 text-[#d4af72]" />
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
                  className="group relative overflow-hidden rounded-2xl border border-white/[0.09] bg-[#131318] shadow-[0_14px_34px_rgba(40,24,16,0.05)]"
                >
                  <div
                    onContextMenu={(e) => {
                      if (!wedding.allowDownload) e.preventDefault();
                    }}
                    className="relative aspect-[4/5] overflow-hidden bg-[#141414] select-none"
                  >
                    <img
                      src={photo.src}
                      alt={photo.title}
                      draggable={wedding.allowDownload}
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
                      <h3 className="text-[14px] font-semibold text-[#f5f1eb]">{photo.title}</h3>
                      <p className="text-[12px] text-[#8d867b]">{photo.eventTag}</p>
                    </div>
                    <span className="rounded-full bg-[#101015] px-2.5 py-1 text-[11px] font-medium text-[#a59e94]">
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
              className="w-full max-w-[380px] rounded-[24px] border border-white/[0.09] bg-[#131318] p-6 text-center shadow-2xl"
            >
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#d4af72]/12 text-[#d4af72]">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="font-serif-display mt-3 text-[32px] leading-none text-[#f5f1eb]">
                Enter Couple PIN
              </h2>
              <p className="mt-2 text-[13.5px] text-[#9c958b]">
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
                className="mt-4 h-12 w-full rounded-xl border border-white/[0.12] bg-[#101015] text-center text-xl font-semibold tracking-[0.35em] outline-none focus:border-[#d4af72]"
              />
              {pinError && <p className="mt-2 text-[12.5px] font-medium text-[#b4392e]">{pinError}</p>}
              <p className="mt-2 text-[11.5px] text-[#8d867b]">Demo PIN: {wedding.pin}</p>
              <div className="mt-5 flex gap-2">
                <button
                  type="button"
                  onClick={() => setPinOpen(false)}
                  className="h-11 flex-1 rounded-full border border-white/[0.12] text-[14px] font-semibold text-[#b8b0a5] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-11 flex-1 rounded-full bg-[#d4af72] text-[#0b0b0e] text-[14px] font-semibold text-white cursor-pointer"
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
