import { useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bell,
  Check,
  CheckCircle2,
  CloudUpload,
  Copy,
  CreditCard,
  ExternalLink,
  HardDrive,
  Heart,
  Image as ImageIcon,
  Lock,
  LogOut,
  Plus,
  Search,
  Send,
  Sparkles,
  Stamp,
  UploadCloud,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import {
  PLANS,
  generateWeddingCode,
  positionToClasses,
  type StudioUser,
  type WatermarkSettings,
  type WeddingRecord,
} from '../data/weddings';

type PanelTab = 'weddings' | 'drive' | 'logo' | 'notifications' | 'plans';

interface StudioDashboardProps {
  user: StudioUser;
  weddings: WeddingRecord[];
  watermark: WatermarkSettings;
  onUpdateWeddings: (list: WeddingRecord[]) => void;
  onUpdateWatermark: (wm: WatermarkSettings) => void;
  onUpdatePlan: (planId: string) => void;
  onLogout: () => void;
}

const POSITIONS = [
  'top-left',
  'top-center',
  'top-right',
  'middle-left',
  'center',
  'middle-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

export default function StudioDashboard({
  user,
  weddings,
  watermark,
  onUpdateWeddings,
  onUpdateWatermark,
  onUpdatePlan,
  onLogout,
}: StudioDashboardProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<PanelTab>('weddings');
  const [search, setSearch] = useState('');
  const [newModalOpen, setNewModalOpen] = useState(false);
  const [toast, setToast] = useState('');

  // New wedding form state
  const [couple, setCouple] = useState('');
  const [city, setCity] = useState('');
  const [pin, setPin] = useState(() => String(Math.floor(1000 + Math.random() * 9000)));

  // Upload simulation state
  const [uploadingForId, setUploadingForId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Watermark local editor state
  const [draftWm, setDraftWm] = useState<WatermarkSettings>(watermark);

  // Notification composer
  const [notifyWeddingId, setNotifyWeddingId] = useState(weddings[0]?.id || '');
  const [notifyChannel, setNotifyChannel] = useState<'whatsapp' | 'email'>('whatsapp');
  const [notifyNote, setNotifyNote] = useState('New highlight photos from the ceremony are live! Take a quick selfie to see yours.');

  // Google Drive toggle
  const [autoBackup, setAutoBackup] = useState(true);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 3200);
  }

  function handleCreateWedding(e: React.FormEvent) {
    e.preventDefault();
    if (!couple.trim() || !city.trim()) return;
    const code = generateWeddingCode(couple);
    const created: WeddingRecord = {
      id: `w-${Date.now()}`,
      code,
      couple: couple.trim(),
      city: city.trim(),
      date: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      photoCount: 6,
      statusTag: 'Logo on',
      backupLabel: 'Drive saved',
      pin: pin.trim() || '2026',
      coverImage: '/images/wedding-hero-1.png',
      watermarkEnabled: true,
      driveFolder: `Google Drive / WedFace / ${couple.trim().replace(/[^A-Za-z0-9]+/g, '-')}`,
      guestsNotified: 0,
      photos: weddings[0]?.photos.map((p, i) => ({ ...p, id: `${code}-${i}` })) || [],
    };
    onUpdateWeddings([created, ...weddings]);
    setCouple('');
    setCity('');
    setPin(String(Math.floor(1000 + Math.random() * 9000)));
    setNewModalOpen(false);
    showToast(`Created ${created.couple} · Code ${created.code} · PIN ${created.pin}`);
  }

  function handlePhotoUpload(weddingId: string, e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const count = files.length;
    setUploadingForId(weddingId);
    setUploadProgress(15);

    const step1 = setTimeout(() => setUploadProgress(52), 400);
    const step2 = setTimeout(() => setUploadProgress(88), 850);
    const step3 = setTimeout(() => {
      const updated = weddings.map((w) => {
        if (w.id !== weddingId) return w;
        return {
          ...w,
          photoCount: w.photoCount + count,
          statusTag: 'Logo on' as const,
          backupLabel: 'Drive saved' as const,
        };
      });
      onUpdateWeddings(updated);
      setUploadProgress(100);
      setTimeout(() => {
        setUploadingForId(null);
        setUploadProgress(0);
        showToast(`${count} photo${count > 1 ? 's' : ''} uploaded, watermarked & backed up to Drive.`);
      }, 350);
    }, 1250);

    return () => {
      clearTimeout(step1);
      clearTimeout(step2);
      clearTimeout(step3);
    };
  }

  function copyCode(code: string) {
    navigator.clipboard?.writeText(`${window.location.origin}/w/${code}`).catch(() => {});
    showToast(`Copied guest link for ${code}`);
  }

  function saveWatermarkChanges() {
    onUpdateWatermark(draftWm);
    showToast('Logo watermark settings saved across all weddings.');
  }

  function sendNotifications() {
    const target = weddings.find((w) => w.id === notifyWeddingId);
    if (!target) return;
    const updated = weddings.map((w) =>
      w.id === target.id
        ? {
            ...w,
            guestsNotified: w.guestsNotified + 48,
            statusTag: 'WhatsApp' as const,
            backupLabel: 'Guests notified' as const,
          }
        : w
    );
    onUpdateWeddings(updated);
    showToast(
      `Sent ${notifyChannel === 'whatsapp' ? 'WhatsApp' : 'Email'} update to guests of ${target.couple} under “${user.studioName}”.`
    );
  }

  const filtered = weddings.filter(
    (w) =>
      w.couple.toLowerCase().includes(search.toLowerCase()) ||
      w.city.toLowerCase().includes(search.toLowerCase()) ||
      w.code.toLowerCase().includes(search.toLowerCase())
  );

  const totalPhotos = weddings.reduce((sum, w) => sum + w.photoCount, 0);
  const totalHearts = weddings.reduce(
    (sum, w) => sum + w.photos.filter((p) => p.liked).length,
    0
  );
  const totalNotified = weddings.reduce((sum, w) => sum + w.guestsNotified, 0);
  const wmTextColor =
    draftWm.color === 'gold'
      ? 'text-[#e8c896]'
      : draftWm.color === 'ink'
      ? 'text-[#141414]'
      : 'text-white';

  const navItems: Array<{ id: PanelTab; label: string; icon: typeof ImageIcon }> = [
    { id: 'weddings', label: 'Weddings', icon: ImageIcon },
    { id: 'drive', label: 'Google Drive', icon: HardDrive },
    { id: 'logo', label: 'Logo Watermark', icon: Stamp },
    { id: 'notifications', label: 'WhatsApp / Mail', icon: Bell },
    { id: 'plans', label: 'Plans', icon: CreditCard },
  ];

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#1a1a1a]">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed right-5 top-5 z-50 flex items-center gap-2 rounded-full bg-[#1b1b1b] px-5 py-3 text-[13px] font-medium text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#e8c896]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto grid min-h-screen max-w-[1380px] lg:grid-cols-[248px_1fr]">
        {/* Left Studio Sidebar */}
        <aside className="flex flex-col justify-between border-b border-[#efeae6] bg-white px-5 py-5 lg:border-b-0 lg:border-r lg:py-7">
          <div>
            <Link
              to="/"
              className="font-serif-display block text-[32px] italic leading-none tracking-[-0.03em] text-[#161616]"
            >
              WedFace
            </Link>
            <p className="mt-1 truncate text-[12px] text-[#8a847c]">{user.studioName}</p>

            <nav className="mt-6 flex gap-1.5 overflow-x-auto lg:flex-col">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition cursor-pointer ${
                      active
                        ? 'bg-[#171717] text-white shadow-sm'
                        : 'text-[#5e5954] hover:bg-[#f6f3ef] hover:text-[#171717]'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 hidden border-t border-[#f0ebe6] pt-4 lg:block">
            <div className="mb-3 rounded-xl bg-[#fff8f0] p-3 border border-[#efe2cf]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#9f7942]">
                Active Plan
              </p>
              <p className="mt-0.5 text-[13.5px] font-semibold text-[#1a1a1a]">
                {PLANS.find((p) => p.id === user.planId)?.name || 'WhatsApp'}
              </p>
              <p className="text-[11.5px] text-[#7a746c]">Unlimited weddings & face scans</p>
            </div>
            <button
              type="button"
              onClick={() => {
                onLogout();
                navigate('/');
              }}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-[#6f6a64] transition hover:bg-[#f6f3ef] hover:text-[#b4392e] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </button>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="p-5 sm:p-8 lg:p-10">
          {/* Top Metrics */}
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8a847c]">
                Studio Panel
              </p>
              <h1 className="font-serif-display mt-1 text-[42px] font-normal leading-none tracking-[-0.025em] text-[#141414]">
                {activeTab === 'weddings' && 'Weddings'}
                {activeTab === 'drive' && 'Google Drive Backup'}
                {activeTab === 'logo' && 'Logo Watermark Studio'}
                {activeTab === 'notifications' && 'WhatsApp & Email Alerts'}
                {activeTab === 'plans' && 'Plans & Billing'}
              </h1>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => setNewModalOpen(true)}
                className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#1b1b1b] px-5 text-[13.5px] font-semibold text-white transition hover:bg-[#2f2f2f] cursor-pointer"
              >
                <Plus className="h-4 w-4" />
                New wedding
              </button>
              <button
                type="button"
                onClick={() => {
                  onLogout();
                  navigate('/');
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#e6e1db] bg-white px-4 text-[13px] font-medium text-[#5e5954] lg:hidden cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Out
              </button>
            </div>
          </div>

          <div className="mb-7 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Total Weddings', value: weddings.length, sub: 'Unlimited plan' },
              { label: 'Photos Delivered', value: totalPhotos, sub: 'Watermarked & backed up' },
              { label: 'Guests Notified', value: totalNotified, sub: 'WhatsApp & Email' },
              { label: 'Client Hearts', value: totalHearts, sub: 'Selected favourites' },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-[#efeae6] bg-white p-4 shadow-[0_8px_24px_rgba(40,24,16,0.03)]"
              >
                <p className="text-[12px] font-medium text-[#8a847c]">{stat.label}</p>
                <p className="font-serif-display mt-1 text-[34px] leading-none text-[#141414]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11.5px] text-[#6f6a64]">{stat.sub}</p>
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {/* TAB: WEDDINGS */}
            {activeTab === 'weddings' && (
              <motion.div
                key="weddings"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-[22px] border border-[#efeae6] bg-white p-5 shadow-[0_16px_40px_rgba(40,24,16,0.04)] sm:p-6"
              >
                <div className="mb-5 flex flex-wrap items-center gap-3">
                  <div className="relative flex-1 min-w-[200px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39d96]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search couple, city, or wedding code…"
                      className="h-10 w-full rounded-full border border-[#ebe6e0] bg-[#faf8f6] pl-10 pr-4 text-[13.5px] outline-none focus:border-[#1b1b1b] focus:bg-white"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {filtered.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-[#efeae6] bg-[#faf8f6]/50 p-4 transition hover:bg-[#faf8f6]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                          <img
                            src={w.coverImage}
                            alt={w.couple}
                            className="h-14 w-14 rounded-xl object-cover shadow-sm"
                          />
                          <div>
                            <h3 className="text-[16px] font-semibold text-[#1a1a1a]">{w.couple}</h3>
                            <p className="text-[12.5px] text-[#7a746c]">
                              {w.city} · {w.date} · {w.photoCount} photos
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px]">
                              <span className="rounded-full bg-white px-2.5 py-0.5 font-semibold text-[#1b1b1b] border border-[#e6e1db]">
                                Code: {w.code}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#fff8f0] px-2.5 py-0.5 font-medium text-[#9f7942] border border-[#efe2cf]">
                                <Lock className="h-2.5 w-2.5" /> PIN: {w.pin}
                              </span>
                              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 font-medium text-emerald-700">
                                <Check className="h-2.5 w-2.5" /> {w.backupLabel}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full bg-[#1b1b1b] px-4 text-[12.5px] font-semibold text-white transition hover:bg-[#2f2f2f]">
                            <UploadCloud className="h-3.5 w-3.5" />
                            Upload photos
                            <input
                              type="file"
                              multiple
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => handlePhotoUpload(w.id, e)}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => copyCode(w.code)}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e6e1db] bg-white px-3.5 text-[12.5px] font-medium text-[#1b1b1b] hover:bg-[#f6f3ef] cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5" />
                            Copy link
                          </button>
                          <Link
                            to={`/w/${w.code}`}
                            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e6e1db] bg-white px-3.5 text-[12.5px] font-medium text-[#1b1b1b] hover:bg-[#f6f3ef]"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            Open album
                          </Link>
                        </div>
                      </div>

                      {uploadingForId === w.id && (
                        <div className="mt-3 border-t border-[#ebe6e0] pt-3">
                          <div className="flex justify-between text-[11.5px] font-medium text-[#6f6a64]">
                            <span>Applying studio watermark & syncing to Google Drive…</span>
                            <span>{uploadProgress}%</span>
                          </div>
                          <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#ebe6e0]">
                            <div
                              className="h-full rounded-full bg-[#1b1b1b] transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB: GOOGLE DRIVE */}
            {activeTab === 'drive' && (
              <motion.div
                key="drive"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#efeae6] bg-white p-6">
                  <div className="flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#fff8f0] text-[#9f7942] border border-[#efe2cf]">
                      <HardDrive className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="text-[16px] font-semibold text-[#1a1a1a]">
                        Connected to {user.email}
                      </h3>
                      <p className="text-[13px] text-[#7a746c]">
                        Every uploaded photo gets your logo watermark and saves automatically into Google Drive.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAutoBackup((v) => !v);
                      showToast(`Google Drive auto-backup turned ${!autoBackup ? 'ON' : 'OFF'}`);
                    }}
                    className={`rounded-full px-4 py-2 text-[13px] font-semibold transition cursor-pointer ${
                      autoBackup
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-[#f4f0ec] text-[#6f6a64]'
                    }`}
                  >
                    Auto-backup: {autoBackup ? 'ON' : 'PAUSED'}
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  {weddings.map((w) => (
                    <div
                      key={w.id}
                      className="rounded-2xl border border-[#efeae6] bg-white p-5"
                    >
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-[#1a1a1a]">{w.couple}</h4>
                        <CloudUpload className="h-4 w-4 text-[#a88248]" />
                      </div>
                      <p className="mt-1 text-[12px] text-[#8a847c]">{w.driveFolder}</p>
                      <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#f0ebe6]">
                        <div className="h-full w-full rounded-full bg-[#1b1b1b]" />
                      </div>
                      <p className="mt-2 text-[12px] text-[#6f6a64]">
                        {w.photoCount} / {w.photoCount} files synced · Zero duplicate uploads
                      </p>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* TAB: LOGO WATERMARK */}
            {activeTab === 'logo' && (
              <motion.div
                key="logo"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-6 rounded-[22px] border border-[#efeae6] bg-white p-6 lg:grid-cols-[1.25fr_1fr]"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#efeae6] bg-[#141414]">
                  <img
                    src="/images/wedding-landscape-1.png"
                    alt="Live watermark canvas"
                    className="h-full w-full object-cover"
                  />
                  <div
                    style={{ opacity: draftWm.opacity, transform: `scale(${draftWm.scale})` }}
                    className={`pointer-events-none absolute flex flex-col drop-shadow-md transition-all duration-300 ${wmTextColor} ${positionToClasses(
                      draftWm.position
                    )}`}
                  >
                    <span className="text-[13px] font-semibold tracking-[0.28em]">
                      {draftWm.studioName || 'YOUR STUDIO'}
                    </span>
                    <span className="font-serif-display text-base italic">
                      {draftWm.subtext}
                    </span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Watermark Title
                    </label>
                    <input
                      value={draftWm.studioName}
                      onChange={(e) =>
                        setDraftWm({ ...draftWm, studioName: e.target.value })
                      }
                      className="h-10 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none focus:border-[#1b1b1b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Tagline
                    </label>
                    <input
                      value={draftWm.subtext}
                      onChange={(e) => setDraftWm({ ...draftWm, subtext: e.target.value })}
                      className="h-10 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none focus:border-[#1b1b1b]"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Position
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {POSITIONS.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setDraftWm({ ...draftWm, position: p })}
                          className={`h-8 rounded-lg border text-[10.5px] font-medium capitalize transition cursor-pointer ${
                            draftWm.position === p
                              ? 'border-[#1b1b1b] bg-[#1b1b1b] text-white'
                              : 'border-[#e6e1db] bg-[#faf8f6] text-[#6f6a64]'
                          }`}
                        >
                          {p.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="flex justify-between text-[12px] font-medium text-[#5e5954]">
                        <span>Opacity</span>
                        <span>{Math.round(draftWm.opacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.2}
                        max={1}
                        step={0.05}
                        value={draftWm.opacity}
                        onChange={(e) =>
                          setDraftWm({ ...draftWm, opacity: parseFloat(e.target.value) })
                        }
                        className="mt-2 w-full accent-[#1b1b1b]"
                      />
                    </div>
                    <div>
                      <div className="flex justify-between text-[12px] font-medium text-[#5e5954]">
                        <span>Scale</span>
                        <span>{Math.round(draftWm.scale * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.7}
                        max={1.35}
                        step={0.05}
                        value={draftWm.scale}
                        onChange={(e) =>
                          setDraftWm({ ...draftWm, scale: parseFloat(e.target.value) })
                        }
                        className="mt-2 w-full accent-[#1b1b1b]"
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    {(['white', 'gold', 'ink'] as const).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setDraftWm({ ...draftWm, color: c })}
                        className={`flex-1 rounded-full border py-1.5 text-[12px] font-semibold capitalize cursor-pointer ${
                          draftWm.color === c
                            ? 'border-[#1b1b1b] bg-[#1b1b1b] text-white'
                            : 'border-[#e6e1db] bg-white text-[#5e5954]'
                        }`}
                      >
                        {c}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={saveWatermarkChanges}
                    className="h-11 w-full rounded-full bg-[#1b1b1b] text-[14px] font-semibold text-white transition hover:bg-[#2f2f2f] cursor-pointer"
                  >
                    Save watermark settings
                  </button>
                </div>
              </motion.div>
            )}

            {/* TAB: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]"
              >
                <div className="space-y-4 rounded-[22px] border border-[#efeae6] bg-white p-6">
                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Select wedding
                    </label>
                    <select
                      value={notifyWeddingId}
                      onChange={(e) => setNotifyWeddingId(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    >
                      {weddings.map((w) => (
                        <option key={w.id} value={w.id}>
                          {w.couple} ({w.code})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setNotifyChannel('whatsapp')}
                      className={`flex-1 rounded-full py-2.5 text-[13px] font-semibold cursor-pointer ${
                        notifyChannel === 'whatsapp'
                          ? 'bg-[#1b1b1b] text-white'
                          : 'border border-[#e6e1db] bg-white text-[#5e5954]'
                      }`}
                    >
                      WhatsApp Alert
                    </button>
                    <button
                      type="button"
                      onClick={() => setNotifyChannel('email')}
                      className={`flex-1 rounded-full py-2.5 text-[13px] font-semibold cursor-pointer ${
                        notifyChannel === 'email'
                          ? 'bg-[#1b1b1b] text-white'
                          : 'border border-[#e6e1db] bg-white text-[#5e5954]'
                      }`}
                    >
                      Email Update
                    </button>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Message (sent under “{user.studioName}”)
                    </label>
                    <textarea
                      rows={4}
                      value={notifyNote}
                      onChange={(e) => setNotifyNote(e.target.value)}
                      className="w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] p-3.5 text-[14px] outline-none focus:border-[#1b1b1b]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={sendNotifications}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#1b1b1b] text-[14px] font-semibold text-white hover:bg-[#2f2f2f] cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    Send {notifyChannel === 'whatsapp' ? 'WhatsApp' : 'Email'} update to guests
                  </button>
                </div>

                <div className="rounded-[22px] border border-[#efeae6] bg-[#fff8f0] p-6">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9f7942]">
                    Live Guest Preview
                  </p>
                  <div className="mt-4 rounded-2xl border border-[#e8dac5] bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between text-[12px] text-[#8a847c]">
                      <strong className="text-[#1a1a1a]">{user.studioName}</strong>
                      <span>Just now</span>
                    </div>
                    <p className="mt-2.5 text-[13.5px] leading-relaxed text-[#3a3a3a]">
                      {notifyNote}
                    </p>
                    <div className="mt-3 rounded-xl bg-[#faf8f6] px-3 py-2 text-[12px] font-semibold text-[#1b1b1b]">
                      wedface.in/w/
                      {weddings.find((w) => w.id === notifyWeddingId)?.code || 'ANVI-9SJV'}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-2 text-[13px] text-[#6f6a64]">
                    <Heart className="h-4 w-4 text-rose-500" />
                    <span>{totalHearts} photos hearted by guests across active albums</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* TAB: PLANS */}
            {activeTab === 'plans' && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
              >
                {PLANS.map((plan) => {
                  const isCurrent = user.planId === plan.id;
                  return (
                    <div
                      key={plan.id}
                      className={`flex flex-col justify-between rounded-[20px] border p-5 ${
                        isCurrent
                          ? 'border-[#1b1b1b] bg-[#fff8f0]'
                          : 'border-[#efeae6] bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-[15px] font-semibold text-[#1a1a1a]">{plan.name}</h3>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#1b1b1b] px-2 py-0.5 text-[10px] font-semibold text-white">
                              <Sparkles className="h-2.5 w-2.5" /> Active
                            </span>
                          )}
                        </div>
                        <p className="font-serif-display mt-2 text-[38px] leading-none text-[#141414]">
                          {plan.price}
                        </p>
                        <p className="mt-1 text-[12px] text-[#6f6a64]">
                          {plan.subtitle} · {plan.period}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={isCurrent}
                        onClick={() => {
                          onUpdatePlan(plan.id);
                          showToast(`Switched studio plan to ${plan.name} (${plan.price}).`);
                        }}
                        className="mt-5 h-10 w-full rounded-full border border-[#1b1b1b] bg-[#1b1b1b] text-[13px] font-semibold text-white transition hover:bg-[#2f2f2f] disabled:bg-transparent disabled:text-[#1b1b1b] cursor-pointer disabled:cursor-default"
                      >
                        {isCurrent ? 'Current plan' : 'Switch plan'}
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* New Wedding Modal */}
      <AnimatePresence>
        {newModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onSubmit={handleCreateWedding}
              className="w-full max-w-[440px] rounded-[24px] border border-[#efeae6] bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="font-serif-display text-[32px] leading-none text-[#141414]">
                  New wedding
                </h2>
                <button
                  type="button"
                  onClick={() => setNewModalOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-[#f4f0ec] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-3.5">
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                    Couple / Event name
                  </label>
                  <input
                    required
                    value={couple}
                    onChange={(e) => setCouple(e.target.value)}
                    placeholder="Nisha & Aarav"
                    className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none focus:border-[#1b1b1b]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      City / Venue
                    </label>
                    <input
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Udaipur"
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none focus:border-[#1b1b1b]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Couple Full-Album PIN
                    </label>
                    <input
                      required
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none focus:border-[#1b1b1b]"
                    />
                  </div>
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 h-11 w-full rounded-full bg-[#1b1b1b] text-[14.5px] font-semibold text-white hover:bg-[#2f2f2f] cursor-pointer"
              >
                Create wedding & generate code
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
