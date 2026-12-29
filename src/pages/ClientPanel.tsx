import { useMemo, useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  Copy,
  CreditCard,
  Download,
  ExternalLink,
  Film,
  HardDrive,
  Heart,
  Home,
  Image as ImageIcon,
  Lock,
  MessageCircle,
  QrCode,
  ScanFace,
  Send,
  Sparkles,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import ClientQrModal from '../components/studio/ClientQrModal';
import {
  formatINR,
  type LeadRecord,
  type WatermarkSettings,
  type WeddingRecord,
} from '../data/weddings';

type ClientTab = 'overview' | 'photos' | 'selfie' | 'drive' | 'payments' | 'chat';

interface ClientPanelProps {
  weddings: WeddingRecord[];
  watermark: WatermarkSettings;
  leads: LeadRecord[];
  onToggleLike: (weddingId: string, photoId: string) => void;
  onSendClientMessage: (clientName: string, text: string, phone?: string, email?: string) => void;
}

const STAGES: WeddingRecord['stage'][] = ['Booked', 'Shooting', 'Editing', 'Delivered'];

export default function ClientPanel({
  weddings,
  watermark,
  leads,
  onToggleLike,
  onSendClientMessage,
}: ClientPanelProps) {
  const [selectedId, setSelectedId] = useState(weddings[0]?.id || '');
  const [tab, setTab] = useState<ClientTab>('overview');
  const [photoFilter, setPhotoFilter] = useState<'all' | 'matched' | 'liked'>('all');
  const [qrOpen, setQrOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [chatText, setChatText] = useState('');
  const [toast, setToast] = useState('');

  const wedding = useMemo(
    () => weddings.find((w) => w.id === selectedId) || weddings[0],
    [weddings, selectedId]
  );

  // Match any existing conversation thread for this client (or show a clean starter)
  const clientThread = useMemo(() => {
    const match = leads.find(
      (l) => l.name.toLowerCase() === wedding.couple.toLowerCase()
    );
    return (
      match?.messages || [
        {
          id: 'welcome-1',
          sender: 'studio' as const,
          text: `Welcome ${wedding.couple}! Your luxury album portal is live. Use this chat anytime to ask about edits, prints, or Drive downloads.`,
          time: 'Today',
        },
      ]
    );
  }, [leads, wedding.couple]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((c) => (c === msg ? '' : c)), 2800);
  }

  function runSelfieScan() {
    setScanning(true);
    setScanDone(false);
    setTimeout(() => {
      setScanning(false);
      setScanDone(true);
      setPhotoFilter('matched');
    }, 1700);
  }

  function handleFileSelfie(e: ChangeEvent<HTMLInputElement>) {
    if (e.target.files && e.target.files.length > 0) runSelfieScan();
  }

  function handleChatSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = chatText.trim();
    if (!text) return;
    onSendClientMessage(wedding.couple, text, wedding.clientPhone, wedding.clientEmail);
    setChatText('');
    showToast('Message sent to your studio!');
  }

  const likedCount = wedding.photos.filter((p) => p.liked).length;
  const matchedCount = wedding.photos.filter((p) => p.guestIds.includes('me')).length;
  const paidPct =
    wedding.packageAmount > 0
      ? Math.min(100, Math.round((wedding.paidAmount / wedding.packageAmount) * 100))
      : 100;
  const dueAmount = Math.max(0, (wedding.packageAmount || 0) - (wedding.paidAmount || 0));
  const stageIdx = Math.max(0, STAGES.indexOf(wedding.stage));

  const visiblePhotos = wedding.photos.filter((p) => {
    if (photoFilter === 'liked') return p.liked;
    if (photoFilter === 'matched') return p.guestIds.includes('me');
    return true;
  });

  const cover = wedding.coverDesign;
  const coverTextClass =
    cover?.theme === 'minimal'
      ? 'text-[#141414]'
      : cover?.textColor === 'gold'
      ? 'text-[#f0cf99]'
      : cover?.textColor === 'ivory'
      ? 'text-[#fbf6ee]'
      : 'text-white';

  const navItems: Array<{ id: ClientTab; label: string; icon: typeof Home }> = [
    { id: 'overview', label: 'My Album', icon: Home },
    { id: 'photos', label: 'Photos & Hearts', icon: ImageIcon },
    { id: 'selfie', label: 'AI Selfie Finder', icon: ScanFace },
    { id: 'drive', label: 'Drive & Downloads', icon: HardDrive },
    { id: 'payments', label: 'Payments & Status', icon: CreditCard },
    { id: 'chat', label: 'Message Studio', icon: MessageCircle },
  ];

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#1a1a1a]">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            className="fixed right-5 top-5 z-50 flex items-center gap-2 rounded-full bg-[#141414] px-5 py-3 text-[13px] font-medium text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#e8c896]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[248px_1fr]">
        {/* Client Sidebar */}
        <aside className="flex flex-col justify-between border-b border-[#efeae6] bg-white px-4 py-5 lg:border-b-0 lg:border-r lg:py-7">
          <div>
            <Link
              to="/"
              className="font-serif-display block px-2 text-[34px] italic leading-none tracking-[-0.03em] text-[#141414]"
            >
              WedFace
            </Link>
            <span className="mt-1 inline-flex items-center gap-1 px-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9f7942]">
              <Sparkles className="h-3 w-3" /> Client Portal
            </span>

            <nav className="mt-6 flex gap-1.5 overflow-x-auto lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#141414] text-white shadow-sm'
                        : 'text-[#3a3a3a] hover:bg-[#f6f3ef]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 hidden border-t border-[#f0ebe6] pt-4 lg:block space-y-2">
            <label className="block px-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8a847c]">
              Preview Client
            </label>
            <select
              value={wedding.id}
              onChange={(e) => {
                setSelectedId(e.target.value);
                setScanDone(false);
                setPhotoFilter('all');
              }}
              className="h-10 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3 text-[13px] font-medium outline-none"
            >
              {weddings.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.couple}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setQrOpen(true)}
              className="flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-[#e3d2b9] bg-[#fff8f0] text-[13px] font-semibold text-[#7a5c28] hover:bg-[#f7ead6] cursor-pointer"
            >
              <QrCode className="h-4 w-4" />
              Share Guest QR Card
            </button>
          </div>
        </aside>

        {/* Main Client Area */}
        <main className="p-5 sm:p-8 lg:p-10">
          {/* Header Bar */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a847c]">
                {watermark.studioName} · {wedding.code}
              </p>
              <h1 className="font-serif-display mt-1 text-[42px] font-normal leading-none text-[#141414]">
                {wedding.couple}
              </h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e3d2b9] bg-[#fff8f0] px-4 text-[13px] font-semibold text-[#7a5c28] cursor-pointer"
              >
                <QrCode className="h-4 w-4" />
                QR Card
              </button>
              <Link
                to={`/w/${wedding.code}`}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#141414] px-4 text-[13px] font-semibold text-white"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Guest View
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* OVERVIEW */}
            {tab === 'overview' && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Designed Cover Card */}
                <div
                  className={`relative overflow-hidden rounded-[26px] border border-[#efeae6] shadow-[0_24px_60px_rgba(32,18,10,0.1)] ${
                    cover?.theme === 'framed' ? 'bg-[#f6f0e6] p-3.5' : 'bg-[#141414]'
                  }`}
                >
                  <div className="relative overflow-hidden rounded-[20px]">
                    <img
                      src={wedding.coverImage}
                      alt={wedding.couple}
                      className="h-[280px] w-full object-cover sm:h-[340px]"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        background:
                          cover?.theme === 'minimal'
                            ? `linear-gradient(to top, rgba(251,250,248,0.92), rgba(0,0,0,${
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
                      <h2 className="mt-1.5 text-[clamp(36px,5.5vw,60px)] font-normal leading-none">
                        {cover?.title || wedding.couple}
                      </h2>
                      <p className="mt-1.5 text-[16px] italic opacity-90">
                        {cover?.subtitle || `${wedding.photoCount} curated memories`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => setTab('photos')}
                    className="rounded-2xl border border-[#efeae6] bg-white p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8a847c]">Total Photos</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">
                      {wedding.photoCount}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#6f6a64]">Tap to browse gallery</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoFilter('liked');
                      setTab('photos');
                    }}
                    className="rounded-2xl border border-[#efeae6] bg-white p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8a847c]">Selected for Album</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">{likedCount}</p>
                    <p className="mt-1 text-[11.5px] text-rose-600">Hearted favourites</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('drive')}
                    className="rounded-2xl border border-[#efeae6] bg-white p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8a847c]">Google Drive</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">
                      {!wedding.allowDownload ? 'Locked' : wedding.driveLink ? 'Ready' : 'Soon'}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#6f6a64]">
                      {wedding.allowDownload ? 'High-res download' : 'View only mode'}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('payments')}
                    className="rounded-2xl border border-[#efeae6] bg-white p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8a847c]">Project Status</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">
                      {wedding.stage}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#6f6a64]">
                      {dueAmount > 0 ? `Due ${formatINR(dueAmount)}` : 'Fully paid'}
                    </p>
                  </button>
                </div>

                {/* Progress Timeline */}
                <div className="rounded-[22px] border border-[#efeae6] bg-white p-6">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#8a847c]">
                    Delivery Progress
                  </p>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {STAGES.map((st, idx) => {
                      const done = idx <= stageIdx;
                      return (
                        <div key={st} className="text-center">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-[#141414]' : 'bg-[#ebe6e0]'
                            }`}
                          />
                          <p
                            className={`mt-2 text-[12px] font-semibold ${
                              done ? 'text-[#141414]' : 'text-[#a39d96]'
                            }`}
                          >
                            {st}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* PHOTOS & HEARTS */}
            {tab === 'photos' && (
              <motion.div
                key="photos"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: 'all' as const, label: `All (${wedding.photos.length})` },
                      { id: 'liked' as const, label: `Hearted (${likedCount})` },
                      { id: 'matched' as const, label: `Selfie Matches (${matchedCount})` },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => setPhotoFilter(f.id)}
                        className={`rounded-full px-4 py-2 text-[13px] font-semibold cursor-pointer ${
                          photoFilter === f.id
                            ? 'bg-[#141414] text-white'
                            : 'border border-[#e6e1db] bg-white text-[#5e5954]'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                  {!wedding.allowDownload ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e6d0cc] bg-[#fdf4f3] px-3.5 py-1.5 text-[12px] font-semibold text-[#a63d32]">
                      <Lock className="h-3.5 w-3.5" />
                      View Only · Downloads locked by studio
                    </span>
                  ) : (
                    <p className="text-[12.5px] text-[#7a746c]">
                      Tap the heart on photos you want in your final printed album.
                    </p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePhotos.map((p) => (
                    <article
                      key={p.id}
                      className="overflow-hidden rounded-2xl border border-[#efeae6] bg-white shadow-[0_12px_30px_rgba(40,24,16,0.04)]"
                    >
                      <div
                        onContextMenu={(e) => {
                          if (!wedding.allowDownload) e.preventDefault();
                        }}
                        className="relative aspect-[4/5] bg-[#141414] select-none"
                      >
                        <img
                          src={p.src}
                          alt={p.title}
                          draggable={wedding.allowDownload}
                          className="h-full w-full object-cover"
                        />
                        <div
                          style={{
                            left: `${watermark.xPct ?? 84}%`,
                            top: `${watermark.yPct ?? 84}%`,
                            opacity: watermark.opacity * 0.85,
                            transform: `translate(-50%, -50%) scale(${watermark.scale})`,
                          }}
                          className="pointer-events-none absolute text-white drop-shadow"
                        >
                          <span className="whitespace-nowrap text-[10px] font-semibold tracking-[0.22em]">
                            {watermark.studioName}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onToggleLike(wedding.id, p.id)}
                          aria-label="Toggle favourite"
                          className={`absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full backdrop-blur-md transition cursor-pointer ${
                            p.liked ? 'bg-rose-500 text-white' : 'bg-black/40 text-white'
                          }`}
                        >
                          <Heart className={`h-4 w-4 ${p.liked ? 'fill-current' : ''}`} />
                        </button>
                      </div>
                      <div className="flex items-center justify-between px-4 py-3">
                        <div>
                          <h3 className="text-[14px] font-semibold text-[#141414]">{p.title}</h3>
                          <p className="text-[12px] text-[#8a847c]">{p.eventTag}</p>
                        </div>
                        {wedding.allowDownload ? (
                          <a
                            href={p.src}
                            download={`${p.title}.png`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[#e6e1db] text-[#5e5954] hover:bg-[#f4f0ec]"
                            title="Download photo"
                          >
                            <Download className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <span
                            title="Downloads disabled by studio"
                            className="inline-flex h-8 items-center gap-1 rounded-full border border-[#e6d0cc] bg-[#fdf4f3] px-2.5 text-[10.5px] font-semibold text-[#a63d32]"
                          >
                            <Lock className="h-3 w-3" />
                            View only
                          </span>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              </motion.div>
            )}

            {/* AI SELFIE FINDER */}
            {tab === 'selfie' && (
              <motion.div
                key="selfie"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mx-auto max-w-xl rounded-[24px] border border-[#efeae6] bg-white p-8 text-center shadow-[0_18px_46px_rgba(40,24,16,0.05)]"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#fff8f0] text-[#9f7942] border border-[#efe2cf]">
                  <ScanFace className="h-8 w-8" />
                </div>
                <h2 className="font-serif-display mt-4 text-[38px] leading-none text-[#141414]">
                  Find your photos with one selfie
                </h2>
                <p className="mt-2 text-[14.5px] text-[#6f6a64]">
                  Upload a selfie and we’ll instantly gather every photo featuring you from all {wedding.photoCount} wedding photos.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-[#141414] px-6 text-[14px] font-semibold text-white hover:bg-[#2c2c2c]">
                    <Camera className="h-4 w-4" />
                    Take / Upload Selfie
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
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-[#e6e1db] bg-white px-5 text-[14px] font-semibold text-[#141414] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#a88248]" />
                    Run Demo Scan
                  </button>
                </div>

                {scanning && (
                  <p className="mt-5 text-[13.5px] font-medium text-[#9f7942]">
                    Scanning facial matches across {wedding.photoCount} photos…
                  </p>
                )}
                {scanDone && !scanning && (
                  <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-[13.5px] text-emerald-800">
                    Found <strong>{matchedCount} photos</strong> featuring you!{' '}
                    <button
                      type="button"
                      onClick={() => setTab('photos')}
                      className="font-bold underline cursor-pointer"
                    >
                      View matches →
                    </button>
                  </div>
                )}
              </motion.div>
            )}

            {/* DRIVE & DOWNLOADS */}
            {tab === 'drive' && (
              <motion.div
                key="drive"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-4 md:grid-cols-2"
              >
                <div className="rounded-[22px] border border-[#efeae6] bg-white p-6">
                  <HardDrive className="h-6 w-6 text-[#9f7942]" />
                  <h3 className="mt-3 text-[18px] font-semibold text-[#141414]">
                    Edited Photos (Google Drive)
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#7a746c]">
                    All high-resolution edited photos delivered by {watermark.studioName}.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {!wedding.allowDownload ? (
                      <span className="inline-flex items-center gap-2 rounded-full border border-[#e6d0cc] bg-[#fdf4f3] px-4 py-2 text-[13px] font-semibold text-[#a63d32]">
                        <Lock className="h-3.5 w-3.5" />
                        Downloads locked by studio — message us to enable access.
                      </span>
                    ) : wedding.driveLink ? (
                      <>
                        <a
                          href={wedding.driveLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#141414] px-5 text-[13px] font-semibold text-white"
                        >
                          Open Drive <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(wedding.driveLink).catch(() => {});
                            showToast('Drive link copied!');
                          }}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e6e1db] px-4 text-[13px] font-semibold cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full bg-[#faf8f6] px-4 py-2 text-[13px] text-[#8a847c]">
                        Your studio hasn’t attached the Drive link yet.
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-[22px] border border-[#efeae6] bg-white p-6">
                  <Film className="h-6 w-6 text-[#9f7942]" />
                  <h3 className="mt-3 text-[18px] font-semibold text-[#141414]">
                    RAW Archive & Highlight Film
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#7a746c]">
                    Optional RAW folder and cinematic wedding highlight film links.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {wedding.rawDriveLink && (
                      <a
                        href={wedding.rawDriveLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e6e1db] px-4 text-[13px] font-semibold"
                      >
                        RAW Drive <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {wedding.videoLink && (
                      <a
                        href={wedding.videoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#141414] px-5 text-[13px] font-semibold text-white"
                      >
                        Watch Highlight Film <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {!wedding.rawDriveLink && !wedding.videoLink && (
                      <span className="rounded-full bg-[#faf8f6] px-4 py-2 text-[13px] text-[#8a847c]">
                        Will appear here once uploaded by your studio.
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {/* PAYMENTS & STATUS */}
            {tab === 'payments' && (
              <motion.div
                key="payments"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl space-y-5 rounded-[22px] border border-[#efeae6] bg-white p-6 sm:p-7"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[12px] text-[#8a847c]">Package Total</p>
                    <p className="font-serif-display text-[36px] leading-tight">
                      {formatINR(wedding.packageAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8a847c]">Amount Paid</p>
                    <p className="font-serif-display text-[36px] leading-tight text-emerald-700">
                      {formatINR(wedding.paidAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8a847c]">Balance Due</p>
                    <p className="font-serif-display text-[36px] leading-tight text-[#b4392e]">
                      {formatINR(dueAmount)}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-[12px] font-medium text-[#6f6a64]">
                    <span>Payment completion</span>
                    <span>{paidPct}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#f0ebe6]">
                    <div
                      className="h-full rounded-full bg-[#141414] transition-all"
                      style={{ width: `${paidPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#fff8f0] p-4 text-[13.5px] text-[#6b4f21] border border-[#efe2cf]">
                  <strong>Couple Full-Album PIN:</strong> <span className="font-mono font-bold tracking-widest">{wedding.pin}</span>
                  <br />
                  Share this PIN only with close family who should view all {wedding.photoCount} photos.
                </div>
              </motion.div>
            )}

            {/* DIRECT CHAT WITH STUDIO */}
            {tab === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="flex h-[520px] max-w-3xl flex-col overflow-hidden rounded-[22px] border border-[#efeae6] bg-white shadow-[0_14px_38px_rgba(40,24,16,0.04)]"
              >
                <div className="border-b border-[#f0ebe6] bg-[#faf8f6] px-5 py-4">
                  <h3 className="text-[16px] font-semibold text-[#141414]">
                    Chat with {watermark.studioName}
                  </h3>
                  <p className="text-[12px] text-[#7a746c]">
                    Messages go directly to your photographer’s Leads inbox.
                  </p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-[#fbfaf8] p-5">
                  {clientThread.map((m) => {
                    const isClient = m.sender === 'client';
                    return (
                      <div
                        key={m.id}
                        className={`flex flex-col ${isClient ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[14px] shadow-sm ${
                            isClient
                              ? 'rounded-br-sm bg-[#141414] text-white'
                              : 'rounded-bl-sm border border-[#efeae6] bg-white text-[#1a1a1a]'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="mt-1 px-1 text-[10.5px] text-[#8a847c]">
                          {isClient ? 'You' : watermark.studioName} · {m.time}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleChatSubmit}
                  className="flex gap-2 border-t border-[#f0ebe6] bg-white p-4"
                >
                  <input
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder="Ask about album selection, prints, or Drive photos…"
                    className="h-11 flex-1 rounded-full border border-[#e6e1db] bg-[#faf8f6] px-4 text-[14px] outline-none focus:border-[#141414]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-1.5 rounded-full bg-[#141414] px-5 text-[13.5px] font-semibold text-white cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <ClientQrModal
        open={qrOpen}
        wedding={wedding}
        studioName={watermark.studioName}
        onClose={() => setQrOpen(false)}
      />
    </div>
  );
}
