import { useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  Gem,
  HardDrive,
  Home,
  Lock,
  LogOut,
  Palette,
  Plus,
  QrCode,
  Search,
  Sparkles,
  UploadCloud,
  User,
  Users,
  Wrench,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import ClientEditorModal from '../components/studio/ClientEditorModal';
import ClientQrModal from '../components/studio/ClientQrModal';
import LeadsPanel from '../components/studio/LeadsPanel';
import ToolsPanel from '../components/studio/ToolsPanel';
import {
  PLANS,
  formatINR,
  generateWeddingCode,
  type InstagramGateSettings,
  type LeadRecord,
  type StudioUser,
  type WatermarkSettings,
  type WeddingRecord,
} from '../data/weddings';

type PanelTab = 'dashboard' | 'tools' | 'leads' | 'drive' | 'plans' | 'profile';

interface StudioDashboardProps {
  user: StudioUser;
  weddings: WeddingRecord[];
  watermark: WatermarkSettings;
  igGate: InstagramGateSettings;
  leads: LeadRecord[];
  onUpdateWeddings: (list: WeddingRecord[]) => void;
  onUpdateWatermark: (wm: WatermarkSettings) => void;
  onUpdateIgGate: (ig: InstagramGateSettings) => void;
  onUpdateLeads: (list: LeadRecord[]) => void;
  onUpdateUser: (user: StudioUser) => void;
  onLogout: () => void;
}

export default function StudioDashboard({
  user,
  weddings,
  watermark,
  igGate,
  leads,
  onUpdateWeddings,
  onUpdateWatermark,
  onUpdateIgGate,
  onUpdateLeads,
  onUpdateUser,
  onLogout,
}: StudioDashboardProps) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<PanelTab>('dashboard');
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');

  // Client Editor & QR Modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<WeddingRecord | null>(null);
  const [qrWedding, setQrWedding] = useState<WeddingRecord | null>(null);

  // Upload simulation state
  const [uploadingForId, setUploadingForId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Quick inline Drive link edit
  const [inlineDriveMap, setInlineDriveMap] = useState<Record<string, string>>({});

  // Profile form
  const [pStudio, setPStudio] = useState(user.studioName);
  const [pOwner, setPOwner] = useState(user.ownerName);
  const [pEmail, setPEmail] = useState(user.email);
  const [pPhone, setPPhone] = useState(user.phone);
  const [pCity, setPCity] = useState(user.city || 'Udaipur, Rajasthan');
  const [pBio, setPBio] = useState(
    user.bio || 'Editorial luxury wedding photography & AI instant photo delivery.'
  );
  const [pInsta, setPInsta] = useState(user.instagram || igGate.username || '');

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast((curr) => (curr === msg ? '' : curr)), 3200);
  }

  function handleSaveClient(record: WeddingRecord, isNew: boolean) {
    if (isNew) {
      onUpdateWeddings([record, ...weddings]);
      showToast(`Created ${record.couple} · Code ${record.code} · PIN ${record.pin}`);
    } else {
      onUpdateWeddings(weddings.map((w) => (w.id === record.id ? record : w)));
      showToast(`Saved updates for ${record.couple}`);
    }
    setEditorOpen(false);
    setEditingClient(null);
  }

  function handlePhotoUpload(weddingId: string, e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const count = files.length;
    setUploadingForId(weddingId);
    setUploadProgress(20);
    setTimeout(() => setUploadProgress(65), 350);
    setTimeout(() => {
      onUpdateWeddings(
        weddings.map((w) =>
          w.id === weddingId
            ? {
                ...w,
                photoCount: w.photoCount + count,
                statusTag: 'Logo on' as const,
                backupLabel: 'Drive saved' as const,
              }
            : w
        )
      );
      setUploadProgress(100);
      setTimeout(() => {
        setUploadingForId(null);
        setUploadProgress(0);
        showToast(`${count} photo${count > 1 ? 's' : ''} watermarked & saved to Drive.`);
      }, 300);
    }, 950);
  }

  function saveInlineDriveLink(weddingId: string) {
    const val = (inlineDriveMap[weddingId] || '').trim();
    if (!val) return;
    onUpdateWeddings(
      weddings.map((w) =>
        w.id === weddingId
          ? { ...w, driveLink: val, backupLabel: 'Drive saved' as const }
          : w
      )
    );
    showToast('Client Google Drive link updated!');
  }

  function toggleClientDownload(weddingId: string) {
    const target = weddings.find((w) => w.id === weddingId);
    if (!target) return;
    const nextAllow = !target.allowDownload;
    onUpdateWeddings(
      weddings.map((w) =>
        w.id === weddingId ? { ...w, allowDownload: nextAllow } : w
      )
    );
    showToast(
      nextAllow
        ? `Download ENABLED for ${target.couple}`
        : `Download DISABLED (View Only) for ${target.couple}`
    );
  }

  function handleConvertLeadToClient(lead: LeadRecord) {
    const code = generateWeddingCode(lead.name);
    const numBudget = Number(lead.budget.replace(/\D/g, '')) || 100000;
    const newClient: WeddingRecord = {
      id: `w-${Date.now()}`,
      code,
      couple: lead.name,
      clientPhone: lead.phone,
      clientEmail: lead.email,
      eventType: (lead.eventType as WeddingRecord['eventType']) || 'Wedding',
      city: lead.city,
      date: lead.eventDate,
      stage: 'Booked',
      packageAmount: numBudget,
      paidAmount: 0,
      notes: `Converted from lead (${lead.source}).`,
      photoCount: 6,
      statusTag: 'Logo on',
      backupLabel: 'Drive saved',
      pin: String(Math.floor(1000 + Math.random() * 9000)),
      coverImage: '/images/wedding-hero-1.png',
      coverDesign: {
        theme: 'editorial',
        title: lead.name,
        subtitle: 'A Timeless Celebration',
        dateLine: `${lead.city} · ${lead.eventDate}`,
        font: 'Instrument Serif',
        textColor: 'white',
        overlayOpacity: 0.45,
      },
      watermarkEnabled: true,
      allowDownload: false,
      driveFolder: `Google Drive / WedFace / ${lead.name.replace(/[^A-Za-z0-9]+/g, '-')}`,
      driveLink: '',
      guestsNotified: 0,
      photos: weddings[0]?.photos.map((p, i) => ({ ...p, id: `${code}-${i}` })) || [],
    };
    onUpdateWeddings([newClient, ...weddings]);
    onUpdateLeads(leads.map((l) => (l.id === lead.id ? { ...l, status: 'Booked' } : l)));
    setEditingClient(newClient);
    setEditorOpen(true);
    setActiveTab('dashboard');
    showToast(`Converted ${lead.name} into a client album! Design their cover & add Drive link.`);
  }

  function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    onUpdateUser({
      ...user,
      studioName: pStudio.trim() || user.studioName,
      ownerName: pOwner.trim() || user.ownerName,
      email: pEmail.trim() || user.email,
      phone: pPhone.trim() || user.phone,
      city: pCity.trim(),
      bio: pBio.trim(),
      instagram: pInsta.trim(),
    });
    showToast('Studio profile saved!');
  }

  const unreadLeads = leads.filter((l) => l.unread).length;
  const totalRevenue = weddings.reduce((s, w) => s + (w.paidAmount || 0), 0);
  const totalPending = weddings.reduce(
    (s, w) => s + Math.max(0, (w.packageAmount || 0) - (w.paidAmount || 0)),
    0
  );

  const filteredWeddings = weddings.filter(
    (w) =>
      w.couple.toLowerCase().includes(search.toLowerCase()) ||
      w.city.toLowerCase().includes(search.toLowerCase()) ||
      w.code.toLowerCase().includes(search.toLowerCase())
  );

  const navButtons: Array<{
    id: PanelTab;
    label: string;
    icon: typeof Home;
    badge?: number;
  }> = [
    { id: 'tools', label: 'Tools', icon: Wrench },
    { id: 'leads', label: 'Leads', icon: Users, badge: unreadLeads },
    { id: 'drive', label: 'Google Drive', icon: Cloud },
    { id: 'plans', label: 'Plans', icon: Gem },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-[#fbfaf8] text-[#1a1a1a]">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed right-5 top-5 z-50 flex items-center gap-2 rounded-full bg-[#141414] px-5 py-3 text-[13px] font-medium text-white shadow-xl"
          >
            <CheckCircle2 className="h-4 w-4 text-[#e8c896]" />
            <span>{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="mx-auto grid min-h-screen max-w-[1440px] lg:grid-cols-[240px_1fr]">
        {/* Exact WedFace Sidebar matching screenshot */}
        <aside className="flex flex-col justify-between border-b border-[#efeae6] bg-white px-4 py-5 lg:border-b-0 lg:border-r lg:py-7">
          <div>
            <Link
              to="/"
              className="font-serif-display block px-2 text-[34px] italic leading-none tracking-[-0.03em] text-[#141414]"
            >
              WedFace
            </Link>

            <nav className="mt-6 flex gap-1.5 overflow-x-auto lg:flex-col lg:gap-1.5">
              {/* Dashboard */}
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold transition cursor-pointer ${
                  activeTab === 'dashboard'
                    ? 'bg-[#141414] text-white shadow-sm'
                    : 'text-[#3a3a3a] hover:bg-[#f6f3ef]'
                }`}
              >
                <Home className="h-4 w-4" />
                <span>Dashboard</span>
              </button>

              {/* Prominent + New Wedding button */}
              <button
                type="button"
                onClick={() => {
                  setEditingClient(null);
                  setEditorOpen(true);
                }}
                className="flex shrink-0 items-center gap-2.5 rounded-xl bg-[#141414] px-3.5 py-2.5 text-[14px] font-semibold text-white shadow-[0_8px_18px_rgba(20,20,20,0.16)] transition hover:bg-[#2a2a2a] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#e8c896]" />
                <span>New Wedding</span>
              </button>

              {navButtons.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex shrink-0 items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold transition cursor-pointer ${
                      active
                        ? 'bg-[#141414] text-white shadow-sm'
                        : 'text-[#3a3a3a] hover:bg-[#f6f3ef]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge && item.badge > 0 ? (
                      <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-6 hidden border-t border-[#f0ebe6] pt-4 lg:block">
            <div className="px-2">
              <p className="text-[12px] text-[#8a847c]">Signed in as</p>
              <p className="truncate text-[14px] font-semibold text-[#141414]">
                {user.ownerName || user.studioName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onLogout();
                navigate('/');
              }}
              className="mt-3 flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-[14px] font-semibold text-[#d96060] transition hover:bg-[#fdf4f4] cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="p-5 sm:p-8 lg:p-10">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-serif-display text-[44px] font-normal leading-none tracking-[-0.025em] text-[#141414]">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'tools' && 'Tools'}
              {activeTab === 'leads' && 'Leads'}
              {activeTab === 'drive' && 'Google Drive'}
              {activeTab === 'plans' && 'Plans'}
              {activeTab === 'profile' && 'Profile'}
            </h1>
            <div className="flex items-center gap-2">
              <Link
                to="/client"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e3d2b9] bg-[#fff8f0] px-4 text-[12.5px] font-semibold text-[#7a5c28] hover:bg-[#f7ead6]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Client Panel
              </Link>
              <Link
                to="/"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e6e1db] bg-white px-4 text-[12.5px] font-semibold text-[#5e5954] hover:text-[#141414]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                View Website
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {/* DASHBOARD (Clients & Weddings) */}
            {activeTab === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Metrics */}
                <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                  {[
                    { label: 'Total Clients', value: weddings.length, sub: 'Active & delivered' },
                    { label: 'Unread Leads', value: unreadLeads, sub: `${leads.length} total inquiries` },
                    { label: 'Collected', value: formatINR(totalRevenue), sub: 'Payments received' },
                    { label: 'Balance Due', value: formatINR(totalPending), sub: 'Pending across clients' },
                  ].map((s) => (
                    <div
                      key={s.label}
                      className="rounded-2xl border border-[#efeae6] bg-white p-4 shadow-[0_8px_24px_rgba(40,24,16,0.03)]"
                    >
                      <p className="text-[12px] font-medium text-[#8a847c]">{s.label}</p>
                      <p className="font-serif-display mt-1 text-[34px] leading-none text-[#141414]">
                        {s.value}
                      </p>
                      <p className="mt-1 text-[11.5px] text-[#6f6a64]">{s.sub}</p>
                    </div>
                  ))}
                </div>

                {/* Search + Client List */}
                <div className="rounded-[22px] border border-[#efeae6] bg-white p-5 shadow-[0_14px_38px_rgba(40,24,16,0.04)] sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39d96]" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search client name, city, or wedding code…"
                        className="h-10 w-full rounded-full border border-[#ebe6e0] bg-[#faf8f6] pl-10 pr-4 text-[13.5px] outline-none focus:border-[#1b1b1b] focus:bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClient(null);
                        setEditorOpen(true);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-[#141414] px-5 text-[13.5px] font-semibold text-white hover:bg-[#2c2c2c] cursor-pointer"
                    >
                      <Plus className="h-4 w-4" />
                      Add Client
                    </button>
                  </div>

                  <div className="space-y-4">
                    {filteredWeddings.map((w) => {
                      const due = Math.max(0, (w.packageAmount || 0) - (w.paidAmount || 0));
                      return (
                        <div
                          key={w.id}
                          className="rounded-2xl border border-[#efeae6] bg-[#faf8f6]/55 p-4 transition hover:bg-[#faf8f6]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                              <img
                                src={w.coverImage}
                                alt={w.couple}
                                className="h-16 w-16 rounded-xl object-cover shadow-sm"
                              />
                              <div>
                                <div className="flex flex-wrap items-center gap-2">
                                  <h3 className="text-[16.5px] font-semibold text-[#141414]">
                                    {w.couple}
                                  </h3>
                                  <span className="rounded-full bg-[#fff8f0] px-2.5 py-0.5 text-[11px] font-semibold text-[#9f7942] border border-[#efe2cf]">
                                    {w.stage}
                                  </span>
                                </div>
                                <p className="text-[12.5px] text-[#7a746c]">
                                  {w.eventType} · {w.city} · {w.date} · {w.photoCount} photos
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                                  <span className="rounded-full border border-[#e6e1db] bg-white px-2.5 py-0.5 font-semibold text-[#1b1b1b]">
                                    Code: {w.code}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 font-medium text-[#5e5954] border border-[#e6e1db]">
                                    <Lock className="h-2.5 w-2.5" /> PIN: {w.pin}
                                  </span>
                                  <span className="font-medium text-[#5e5954]">
                                    Paid {formatINR(w.paidAmount)} / {formatINR(w.packageAmount)}
                                    {due > 0 && (
                                      <span className="ml-1 text-[#b4392e]">
                                        (Due {formatINR(due)})
                                      </span>
                                    )}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingClient(w);
                                  setEditorOpen(true);
                                }}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#141414] px-3.5 text-[12.5px] font-semibold text-white hover:bg-[#2c2c2c] cursor-pointer"
                              >
                                <Palette className="h-3.5 w-3.5 text-[#e8c896]" />
                                Edit & Design Cover
                              </button>
                              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#e6e1db] bg-white px-3.5 text-[12.5px] font-semibold text-[#1b1b1b] hover:bg-[#f6f3ef]">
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
                                onClick={() => setQrWedding(w)}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e3d2b9] bg-[#fff8f0] px-3.5 text-[12.5px] font-semibold text-[#7a5c28] hover:bg-[#f7ead6] cursor-pointer"
                              >
                                <QrCode className="h-3.5 w-3.5" />
                                QR Code
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  navigator.clipboard
                                    ?.writeText(`${window.location.origin}/w/${w.code}`)
                                    .catch(() => {});
                                  showToast(`Copied guest link for ${w.code}`);
                                }}
                                className="inline-flex h-9 items-center gap-1 rounded-full border border-[#e6e1db] bg-white px-3 text-[12.5px] font-medium text-[#1b1b1b] cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <Link
                                to={`/w/${w.code}`}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#e6e1db] bg-white px-3.5 text-[12.5px] font-semibold text-[#1b1b1b] hover:bg-[#f6f3ef]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Album
                              </Link>
                            </div>
                          </div>

                          {/* Drive Link + Download Permission Switch right below each client */}
                          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-[#ebe6e0] pt-3">
                            <button
                              type="button"
                              onClick={() => toggleClientDownload(w.id)}
                              className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border px-3 text-[12px] font-semibold transition cursor-pointer ${
                                w.allowDownload
                                  ? 'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                                  : 'border-[#e6d0cc] bg-[#fdf4f3] text-[#a63d32] hover:bg-[#fae8e6]'
                              }`}
                              title="Toggle whether this client can download photos"
                            >
                              {w.allowDownload ? (
                                <Download className="h-3.5 w-3.5" />
                              ) : (
                                <Lock className="h-3.5 w-3.5" />
                              )}
                              <span>{w.allowDownload ? 'Download: ON' : 'View Only: NO Download'}</span>
                              <span
                                className={`relative inline-flex h-4 w-7 items-center rounded-full transition ${
                                  w.allowDownload ? 'bg-emerald-600' : 'bg-[#c9b7b4]'
                                }`}
                              >
                                <span
                                  className={`inline-block h-3 w-3 transform rounded-full bg-white transition ${
                                    w.allowDownload ? 'translate-x-3.5' : 'translate-x-0.5'
                                  }`}
                                />
                              </span>
                            </button>

                            <HardDrive className="ml-1 h-4 w-4 shrink-0 text-[#a88248]" />
                            <input
                              value={inlineDriveMap[w.id] ?? w.driveLink}
                              onChange={(e) =>
                                setInlineDriveMap((prev) => ({
                                  ...prev,
                                  [w.id]: e.target.value,
                                }))
                              }
                              placeholder="Paste this client's Google Drive link (https://drive.google.com/...)"
                              className="h-9 flex-1 min-w-[200px] rounded-xl border border-[#e6e1db] bg-white px-3 text-[12.5px] outline-none focus:border-[#1b1b1b]"
                            />
                            <button
                              type="button"
                              onClick={() => saveInlineDriveLink(w.id)}
                              className="h-9 rounded-xl bg-[#141414] px-3.5 text-[12px] font-semibold text-white hover:bg-[#2c2c2c] cursor-pointer"
                            >
                              Save Drive Link
                            </button>
                            {w.driveLink && (
                              <a
                                href={w.driveLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#e6e1db] bg-white px-3 text-[12px] font-semibold text-[#1b1b1b]"
                              >
                                Open
                              </a>
                            )}
                          </div>

                          {uploadingForId === w.id && (
                            <div className="mt-3">
                              <div className="flex justify-between text-[11.5px] font-medium text-[#6f6a64]">
                                <span>Applying logo watermark & backing up to Drive…</span>
                                <span>{uploadProgress}%</span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#ebe6e0]">
                                <div
                                  className="h-full rounded-full bg-[#141414] transition-all"
                                  style={{ width: `${uploadProgress}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {/* TOOLS (Exact screenshot match: IG Follow Gate + Draggable White/Black Logo Boards) */}
            {activeTab === 'tools' && (
              <motion.div
                key="tools"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <ToolsPanel
                  igGate={igGate}
                  watermark={watermark}
                  onSaveIgGate={(next) => {
                    onUpdateIgGate(next);
                    showToast(
                      next.enabled
                        ? `Instagram follow gate ON (@${next.username})`
                        : 'Instagram follow gate turned OFF'
                    );
                  }}
                  onSaveWatermark={(next) => {
                    onUpdateWatermark(next);
                    showToast('Studio logo position saved for all albums.');
                  }}
                />
              </motion.div>
            )}

            {/* LEADS CRM & DIRECT MESSAGING */}
            {activeTab === 'leads' && (
              <motion.div
                key="leads"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <LeadsPanel
                  leads={leads}
                  studioName={user.studioName}
                  onUpdateLeads={onUpdateLeads}
                  onConvertLeadToClient={handleConvertLeadToClient}
                />
              </motion.div>
            )}

            {/* GOOGLE DRIVE */}
            {activeTab === 'drive' && (
              <motion.div
                key="drive"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-4"
              >
                <div className="rounded-[22px] border border-[#efeae6] bg-white p-6">
                  <h3 className="text-[16px] font-semibold text-[#141414]">
                    Connected Drive · {user.email}
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#7a746c]">
                    Each client album stores its own Google Drive folder link below so couples can download directly.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {weddings.map((w) => (
                    <div key={w.id} className="rounded-2xl border border-[#efeae6] bg-white p-5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-[#141414]">{w.couple}</h4>
                        <span className="text-[11.5px] text-[#8a847c]">{w.photoCount} photos</span>
                      </div>
                      <p className="mt-1 truncate text-[12px] text-[#7a746c]">
                        {w.driveLink || 'No Google Drive link attached yet'}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingClient(w);
                            setEditorOpen(true);
                          }}
                          className="rounded-full bg-[#141414] px-4 py-1.5 text-[12px] font-semibold text-white cursor-pointer"
                        >
                          Manage Drive Link
                        </button>
                        {w.driveLink && (
                          <a
                            href={w.driveLink}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-[#e6e1db] px-4 py-1.5 text-[12px] font-semibold text-[#1b1b1b]"
                          >
                            Open Drive
                          </a>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {/* PLANS */}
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
                          ? 'border-[#141414] bg-[#fff8f0]'
                          : 'border-[#efeae6] bg-white'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-[15px] font-semibold text-[#141414]">{plan.name}</h3>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#141414] px-2 py-0.5 text-[10px] font-semibold text-white">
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
                          onUpdateUser({ ...user, planId: plan.id });
                          showToast(`Switched plan to ${plan.name}`);
                        }}
                        className="mt-5 h-10 w-full rounded-full border border-[#141414] bg-[#141414] text-[13px] font-semibold text-white disabled:bg-transparent disabled:text-[#141414] cursor-pointer disabled:cursor-default"
                      >
                        {isCurrent ? 'Current plan' : 'Switch plan'}
                      </button>
                    </div>
                  );
                })}
              </motion.div>
            )}

            {/* PROFILE */}
            {activeTab === 'profile' && (
              <motion.form
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                onSubmit={handleSaveProfile}
                className="max-w-2xl space-y-4 rounded-[22px] border border-[#efeae6] bg-white p-6 sm:p-7"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Studio Name
                    </label>
                    <input
                      value={pStudio}
                      onChange={(e) => setPStudio(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Owner Name
                    </label>
                    <input
                      value={pOwner}
                      onChange={(e) => setPOwner(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Email / Gmail
                    </label>
                    <input
                      type="email"
                      value={pEmail}
                      onChange={(e) => setPEmail(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      WhatsApp Number
                    </label>
                    <input
                      value={pPhone}
                      onChange={(e) => setPPhone(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      City
                    </label>
                    <input
                      value={pCity}
                      onChange={(e) => setPCity(e.target.value)}
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                      Instagram Username
                    </label>
                    <input
                      value={pInsta}
                      onChange={(e) => setPInsta(e.target.value.replace(/^@/, ''))}
                      placeholder="yourstudio"
                      className="h-11 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[#3a3a3a]">
                    Studio Bio
                  </label>
                  <textarea
                    rows={3}
                    value={pBio}
                    onChange={(e) => setPBio(e.target.value)}
                    className="w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] p-3.5 text-[14px] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-[#141414] px-7 py-2.5 text-[14px] font-semibold text-white hover:bg-[#2d2d2d] cursor-pointer"
                >
                  Save Profile
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Per-Client Scannable QR Card Modal */}
      <ClientQrModal
        open={Boolean(qrWedding)}
        wedding={qrWedding}
        studioName={user.studioName}
        onClose={() => setQrWedding(null)}
      />

      {/* Per-Client Creator, Cover Designer & Drive Link Modal */}
      <ClientEditorModal
        key={editingClient?.id || (editorOpen ? 'new-open' : 'closed')}
        open={editorOpen}
        initial={editingClient}
        onClose={() => {
          setEditorOpen(false);
          setEditingClient(null);
        }}
        onSave={handleSaveClient}
      />
    </div>
  );
}
