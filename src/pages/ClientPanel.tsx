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
  LogOut,
  MessageCircle,
  QrCode,
  ScanFace,
  Send,
  Sparkles,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import ClientQrModal from '../components/studio/ClientQrModal';
import QrScannerModal from '../components/QrScannerModal';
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
const CLIENT_SESSION_KEY = 'wedfare_client_session_v1';

export default function ClientPanel({
  weddings,
  watermark,
  leads,
  onToggleLike,
  onSendClientMessage,
}: ClientPanelProps) {
  const [searchParams] = useSearchParams();
  const [selectedId, setSelectedId] = useState<string>(() => {
    const qCode = (searchParams.get('code') || '').trim().toUpperCase();
    const qPin = (searchParams.get('pin') || '').trim();
    if (qCode && qPin) {
      const match = weddings.find(
        (w) => w.code.toUpperCase() === qCode && w.pin.trim() === qPin
      );
      if (match) {
        try {
          sessionStorage.setItem(CLIENT_SESSION_KEY, match.id);
        } catch {
          // ignore
        }
        return match.id;
      }
    }
    try {
      const saved = sessionStorage.getItem(CLIENT_SESSION_KEY);
      if (saved && weddings.some((w) => w.id === saved)) return saved;
    } catch {
      // ignore
    }
    return '';
  });
  const [authCode, setAuthCode] = useState((searchParams.get('code') || '').toUpperCase());
  const [authPin, setAuthPin] = useState('');
  const [authError, setAuthError] = useState('');
  const [tab, setTab] = useState<ClientTab>('overview');
  const [photoFilter, setPhotoFilter] = useState<'all' | 'matched' | 'liked'>('all');
  const [qrOpen, setQrOpen] = useState(false);
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [scanDone, setScanDone] = useState(false);
  const [chatText, setChatText] = useState('');
  const [toast, setToast] = useState('');

  const wedding = useMemo(
    () => weddings.find((w) => w.id === selectedId) || null,
    [weddings, selectedId]
  );

  // Match any existing conversation thread for this client (or show a clean starter)
  const clientThread = useMemo(() => {
    if (!wedding) return [];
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
  }, [leads, wedding]);

  function handleClientLogin(e: React.FormEvent) {
    e.preventDefault();
    const cleanCode = authCode.trim().toUpperCase();
    const cleanPin = authPin.trim();
    const match = weddings.find(
      (w) => w.code.toUpperCase() === cleanCode && w.pin.trim() === cleanPin
    );
    if (!match) {
      setAuthError('Invalid Event Code or PIN. Please check the credentials shared by your studio.');
      return;
    }
    setAuthError('');
    setSelectedId(match.id);
    setScanDone(false);
    setPhotoFilter('all');
    try {
      sessionStorage.setItem(CLIENT_SESSION_KEY, match.id);
    } catch {
      // ignore
    }
  }

  function handleClientLogout() {
    setSelectedId('');
    setAuthPin('');
    setAuthError('');
    setScanDone(false);
    setPhotoFilter('all');
    try {
      sessionStorage.removeItem(CLIENT_SESSION_KEY);
    } catch {
      // ignore
    }
  }

  if (!wedding) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0b0e] px-5 text-[#f5f1eb]">
        <div className="w-full max-w-[440px] rounded-[28px] border border-white/[0.12] bg-[#131318] p-8 shadow-2xl">
          <div className="mb-7 text-center">
            <p className="font-serif-display text-[38px] italic leading-none text-[#f5f1eb]">
              Aurelia
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d4af72]">
              <Lock className="h-3 w-3" /> Private Client Portal
            </p>
            <p className="mt-3 text-[13px] leading-relaxed text-[#a69f96]">
              Enter your unique Event Code and PIN to access only your own wedding photos and album details.
            </p>
          </div>

          <form onSubmit={handleClientLogin} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c7bfb4]">
                Event Code
              </label>
              <input
                type="text"
                value={authCode}
                onChange={(e) => {
                  setAuthCode(e.target.value.toUpperCase());
                  if (authError) setAuthError('');
                }}
                placeholder="e.g. AARAV-2026"
                required
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0b0b0e] px-4 text-[14px] tracking-[0.06em] text-[#f5f1eb] outline-none focus:border-[#d4af72]"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#c7bfb4]">
                Private PIN
              </label>
              <input
                type="password"
                value={authPin}
                onChange={(e) => {
                  setAuthPin(e.target.value);
                  if (authError) setAuthError('');
                }}
                placeholder="Enter your private PIN"
                required
                className="h-11 w-full rounded-xl border border-white/15 bg-[#0b0b0e] px-4 text-[14px] tracking-[0.1em] text-[#f5f1eb] outline-none focus:border-[#d4af72]"
              />
            </div>

            {authError && (
              <p className="rounded-xl border border-red-400/30 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] text-red-200">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="mt-2 h-11 w-full rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[12px] font-bold uppercase tracking-[0.18em] text-[#0b0b0e] transition hover:brightness-110 cursor-pointer"
            >
              Access My Photos
            </button>
          </form>

          <p className="mt-6 text-center text-[12px] text-[#8c857c]">
            Each client account is locked exclusively to its own private event gallery.
          </p>
        </div>
      </div>
    );
  }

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
    if (!text || !wedding) return;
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
      ? 'text-[#f5f1eb]'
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
    <div className="min-h-screen bg-[#0b0b0e] text-[#f5f1eb]">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            className="fixed right-5 top-5 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-5 py-3 text-[13px] font-medium text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#e8c896]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="min-h-screen">
        {/* Horizontal Editorial Top Navigation (inspired by Image 2) */}
        <header className="sticky top-0 z-30 border-b border-white/[0.09] bg-[#0b0b0e]/90 backdrop-blur-xl">
          <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="flex items-center gap-4">
                <Link
                  to="/"
                  className="font-serif-display text-[32px] italic leading-none tracking-[-0.02em] text-[#f5f1eb]"
                >
                  Aurelia
                </Link>
                <span className="hidden h-4 w-px bg-white/15 sm:block" />
                <span className="hidden items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af72] sm:inline-flex">
                  <Sparkles className="h-3 w-3" /> Client Portal
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex h-9 items-center gap-2 rounded-full border border-white/[0.14] bg-[#131318] px-3.5 text-[12px] font-medium text-[#f5f1eb]">
                  <Lock className="h-3 w-3 text-[#d4af72]" />
                  {wedding.couple}
                </span>
                <button
                  type="button"
                  onClick={handleClientLogout}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-[#131318] px-3.5 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#c7bfb4] hover:border-white/30 hover:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
                <button
                  type="button"
                  onClick={() => setScannerOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/15 bg-[#131318] px-4 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#f5f1eb] hover:border-[#d4af72]/50 cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5 text-[#d4af72]" />
                  Scan QR
                </button>
                <button
                  type="button"
                  onClick={() => setQrOpen(true)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#d4af72]/35 bg-[#d4af72]/12 px-4 text-[11.5px] font-semibold uppercase tracking-[0.14em] text-[#edd4a6] hover:bg-[#d4af72]/20 cursor-pointer"
                >
                  <QrCode className="h-3.5 w-3.5" />
                  QR Card
                </button>
                <Link
                  to={`/w/${wedding.code}`}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-4 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#0b0b0e]"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Guest View
                </Link>
              </div>
            </div>

            <nav className="flex items-center gap-7 overflow-x-auto border-t border-white/[0.06] sm:gap-9">
              {navItems.map((item) => {
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`relative shrink-0 whitespace-nowrap py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.22em] transition cursor-pointer ${
                      active
                        ? 'text-[#f5f1eb]'
                        : 'text-[#8d867b] hover:text-[#d4cdc3]'
                    }`}
                  >
                    {item.label}
                    {active && (
                      <motion.span
                        layoutId="clientNavUnderline"
                        transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#d4af72]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </header>

        {/* Main Client Area */}
        <main className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-7">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af72]">
              {watermark.studioName} · {wedding.code}
            </p>
            <h1 className="font-serif-display mt-1 text-[44px] font-normal leading-none text-[#f5f1eb]">
              {wedding.couple}
            </h1>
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
                  className={`relative overflow-hidden rounded-[26px] border border-white/[0.09] shadow-[0_24px_60px_rgba(32,18,10,0.1)] ${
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
                    className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8d867b]">Total Photos</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">
                      {wedding.photoCount}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">Tap to browse gallery</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoFilter('liked');
                      setTab('photos');
                    }}
                    className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8d867b]">Selected for Album</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">{likedCount}</p>
                    <p className="mt-1 text-[11.5px] text-rose-600">Hearted favourites</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('drive')}
                    className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8d867b]">Google Drive</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">
                      {!wedding.allowDownload ? 'Locked' : wedding.driveLink ? 'Ready' : 'Soon'}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">
                      {wedding.allowDownload ? 'High-res download' : 'View only mode'}
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTab('payments')}
                    className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 text-left transition hover:border-[#d5ccc2] cursor-pointer"
                  >
                    <p className="text-[12px] text-[#8d867b]">Project Status</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none">
                      {wedding.stage}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">
                      {dueAmount > 0 ? `Due ${formatINR(dueAmount)}` : 'Fully paid'}
                    </p>
                  </button>
                </div>

                {/* Progress Timeline */}
                <div className="rounded-[22px] border border-white/[0.09] bg-[#131318] p-6">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-[#8d867b]">
                    Delivery Progress
                  </p>
                  <div className="mt-4 grid grid-cols-4 gap-2">
                    {STAGES.map((st, idx) => {
                      const done = idx <= stageIdx;
                      return (
                        <div key={st} className="text-center">
                          <div
                            className={`h-2 rounded-full ${
                              done ? 'bg-[#141414]' : 'bg-white/[0.08]'
                            }`}
                          />
                          <p
                            className={`mt-2 text-[12px] font-semibold ${
                              done ? 'text-[#f5f1eb]' : 'text-[#a39d96]'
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
                            ? 'bg-[#d4af72] text-[#0b0b0e]'
                            : 'border border-white/[0.12] bg-[#131318] text-[#b8b0a5]'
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
                    <p className="text-[12.5px] text-[#9c958b]">
                      Tap the heart on photos you want in your final printed album.
                    </p>
                  )}
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {visiblePhotos.map((p) => (
                    <article
                      key={p.id}
                      className="overflow-hidden rounded-2xl border border-white/[0.09] bg-[#131318] shadow-[0_12px_30px_rgba(40,24,16,0.04)]"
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
                          <h3 className="text-[14px] font-semibold text-[#f5f1eb]">{p.title}</h3>
                          <p className="text-[12px] text-[#8d867b]">{p.eventTag}</p>
                        </div>
                        {wedding.allowDownload ? (
                          <a
                            href={p.src}
                            download={`${p.title}.png`}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.12] text-[#b8b0a5] hover:bg-white/[0.07]"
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
                className="mx-auto max-w-xl rounded-[24px] border border-white/[0.09] bg-[#131318] p-8 text-center shadow-[0_18px_46px_rgba(40,24,16,0.05)]"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#d4af72]/12 text-[#d4af72] border border-[#d4af72]/30">
                  <ScanFace className="h-8 w-8" />
                </div>
                <h2 className="font-serif-display mt-4 text-[38px] leading-none text-[#f5f1eb]">
                  Find your photos with one selfie
                </h2>
                <p className="mt-2 text-[14.5px] text-[#a59e94]">
                  Upload a selfie and we’ll instantly gather every photo featuring you from all {wedding.photoCount} wedding photos.
                </p>

                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <label className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-6 text-[14px] font-semibold text-white hover:brightness-110">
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
                    className="inline-flex h-12 items-center gap-2 rounded-full border border-white/[0.12] bg-[#131318] px-5 text-[14px] font-semibold text-[#f5f1eb] cursor-pointer"
                  >
                    <Sparkles className="h-4 w-4 text-[#d4af72]" />
                    Run Demo Scan
                  </button>
                </div>

                {scanning && (
                  <p className="mt-5 text-[13.5px] font-medium text-[#d4af72]">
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
                <div className="rounded-[22px] border border-white/[0.09] bg-[#131318] p-6">
                  <HardDrive className="h-6 w-6 text-[#d4af72]" />
                  <h3 className="mt-3 text-[18px] font-semibold text-[#f5f1eb]">
                    Edited Photos (Google Drive)
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#9c958b]">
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
                          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-5 text-[13px] font-semibold text-white"
                        >
                          Open Drive <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(wedding.driveLink).catch(() => {});
                            showToast('Drive link copied!');
                          }}
                          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/[0.12] px-4 text-[13px] font-semibold cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" /> Copy
                        </button>
                      </>
                    ) : (
                      <span className="rounded-full bg-[#101015] px-4 py-2 text-[13px] text-[#8d867b]">
                        Your studio hasn’t attached the Drive link yet.
                      </span>
                    )}
                  </div>
                </div>

                <div className="rounded-[22px] border border-white/[0.09] bg-[#131318] p-6">
                  <Film className="h-6 w-6 text-[#d4af72]" />
                  <h3 className="mt-3 text-[18px] font-semibold text-[#f5f1eb]">
                    RAW Archive & Highlight Film
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#9c958b]">
                    Optional RAW folder and cinematic wedding highlight film links.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {wedding.rawDriveLink && (
                      <a
                        href={wedding.rawDriveLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/[0.12] px-4 text-[13px] font-semibold"
                      >
                        RAW Drive <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {wedding.videoLink && (
                      <a
                        href={wedding.videoLink}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-5 text-[13px] font-semibold text-white"
                      >
                        Watch Highlight Film <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {!wedding.rawDriveLink && !wedding.videoLink && (
                      <span className="rounded-full bg-[#101015] px-4 py-2 text-[13px] text-[#8d867b]">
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
                className="max-w-2xl space-y-5 rounded-[22px] border border-white/[0.09] bg-[#131318] p-6 sm:p-7"
              >
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <p className="text-[12px] text-[#8d867b]">Package Total</p>
                    <p className="font-serif-display text-[36px] leading-tight">
                      {formatINR(wedding.packageAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8d867b]">Amount Paid</p>
                    <p className="font-serif-display text-[36px] leading-tight text-emerald-700">
                      {formatINR(wedding.paidAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] text-[#8d867b]">Balance Due</p>
                    <p className="font-serif-display text-[36px] leading-tight text-[#b4392e]">
                      {formatINR(dueAmount)}
                    </p>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex justify-between text-[12px] font-medium text-[#a59e94]">
                    <span>Payment completion</span>
                    <span>{paidPct}%</span>
                  </div>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#131318]/[0.08]">
                    <div
                      className="h-full rounded-full bg-[#141414] transition-all"
                      style={{ width: `${paidPct}%` }}
                    />
                  </div>
                </div>

                <div className="rounded-xl bg-[#d4af72]/12 p-4 text-[13.5px] text-[#edd4a6] border border-[#d4af72]/30">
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
                className="flex h-[520px] max-w-3xl flex-col overflow-hidden rounded-[22px] border border-white/[0.09] bg-[#131318] shadow-[0_14px_38px_rgba(40,24,16,0.04)]"
              >
                <div className="border-b border-white/[0.08] bg-[#101015] px-5 py-4">
                  <h3 className="text-[16px] font-semibold text-[#f5f1eb]">
                    Chat with {watermark.studioName}
                  </h3>
                  <p className="text-[12px] text-[#9c958b]">
                    Messages go directly to your photographer’s Leads inbox.
                  </p>
                </div>

                <div className="flex-1 space-y-3 overflow-y-auto bg-[#0b0b0e] p-5">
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
                              ? 'rounded-br-sm bg-[#d4af72] text-[#0b0b0e]'
                              : 'rounded-bl-sm border border-white/[0.09] bg-[#131318] text-[#f5f1eb]'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="mt-1 px-1 text-[10.5px] text-[#8d867b]">
                          {isClient ? 'You' : watermark.studioName} · {m.time}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleChatSubmit}
                  className="flex gap-2 border-t border-white/[0.08] bg-[#131318] p-4"
                >
                  <input
                    value={chatText}
                    onChange={(e) => setChatText(e.target.value)}
                    placeholder="Ask about album selection, prints, or Drive photos…"
                    className="h-11 flex-1 rounded-full border border-white/[0.12] bg-[#101015] px-4 text-[14px] outline-none focus:border-[#d4af72]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-11 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-5 text-[13.5px] font-semibold text-white cursor-pointer"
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
      <QrScannerModal open={scannerOpen} onClose={() => setScannerOpen(false)} />
    </div>
  );
}
