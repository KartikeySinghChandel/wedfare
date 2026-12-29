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
  MessageCircle,
  Palette,
  Plus,
  QrCode,
  Search,
  Sparkles,
  UploadCloud,
  User,
  Users,
  Wrench,
  X,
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

  // Client Editor, QR & Pending Payments Modals
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<WeddingRecord | null>(null);
  const [qrWedding, setQrWedding] = useState<WeddingRecord | null>(null);
  const [pendingModalOpen, setPendingModalOpen] = useState(false);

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
      driveFolder: `Google Drive / Aurelia / ${lead.name.replace(/[^A-Za-z0-9]+/g, '-')}`,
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

  const pendingClients = weddings
    .map((w) => ({
      wedding: w,
      due: Math.max(0, (w.packageAmount || 0) - (w.paidAmount || 0)),
    }))
    .filter((item) => item.due > 0)
    .sort((a, b) => b.due - a.due);

  function markClientPaid(weddingId: string) {
    const target = weddings.find((w) => w.id === weddingId);
    if (!target) return;
    onUpdateWeddings(
      weddings.map((w) =>
        w.id === weddingId ? { ...w, paidAmount: w.packageAmount } : w
      )
    );
    showToast(`Marked ${target.couple} as fully paid!`);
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
    <div className="min-h-screen bg-[#0b0b0e] text-[#f5f1eb]">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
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
            {/* Upper Row: Brand + Quick Actions */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-4">
              <div className="flex items-center gap-4">
                <Link
                  to="/"
                  className="font-serif-display text-[32px] italic leading-none tracking-[-0.02em] text-[#f5f1eb]"
                >
                  Aurelia
                </Link>
                <span className="hidden h-4 w-px bg-white/15 sm:block" />
                <span className="hidden text-[11px] font-medium uppercase tracking-[0.2em] text-[#a59e94] sm:block">
                  {user.ownerName || user.studioName}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingClient(null);
                    setEditorOpen(true);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-4 text-[11.5px] font-bold uppercase tracking-[0.14em] text-[#0b0b0e] shadow-[0_6px_18px_rgba(212,175,114,0.22)] transition hover:brightness-110 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  New Wedding
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onLogout();
                    navigate('/');
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/12 px-3.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-[#d97777] transition hover:bg-white/[0.05] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            </div>

            {/* Lower Row: Editorial Uppercase Underline Navigation */}
            <nav className="flex items-center gap-7 overflow-x-auto border-t border-white/[0.06] sm:gap-9">
              {[
                { id: 'dashboard' as PanelTab, label: 'Dashboard' },
                ...navButtons.map((b) => ({
                  id: b.id,
                  label: b.label,
                  badge: b.badge,
                })),
              ].map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`relative shrink-0 whitespace-nowrap py-3.5 text-[11.5px] font-semibold uppercase tracking-[0.22em] transition cursor-pointer ${
                      active
                        ? 'text-[#f5f1eb]'
                        : 'text-[#8d867b] hover:text-[#d4cdc3]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.label}
                      {'badge' in item && item.badge && item.badge > 0 ? (
                        <span className="rounded-full bg-[#d4af72] px-1.5 py-0.5 text-[9.5px] font-bold tracking-normal text-[#0b0b0e]">
                          {item.badge}
                        </span>
                      ) : null}
                    </span>
                    {active && (
                      <motion.span
                        layoutId="studioNavUnderline"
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

        {/* Main Content */}
        <main className="mx-auto max-w-[1320px] px-5 py-8 sm:px-8 sm:py-10">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <h1 className="font-serif-display text-[44px] font-normal leading-none tracking-[-0.025em] text-[#f5f1eb]">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'tools' && 'Tools'}
              {activeTab === 'leads' && 'Leads'}
              {activeTab === 'drive' && 'Google Drive'}
              {activeTab === 'plans' && 'Plans'}
              {activeTab === 'profile' && 'Profile'}
            </h1>
            <Link
              to="/"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#131318] px-4 text-[12px] font-semibold uppercase tracking-[0.12em] text-[#b8b0a5] hover:text-[#f5f1eb]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              View Website
            </Link>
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
                  <div className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
                    <p className="text-[12px] font-medium text-[#8d867b]">Total Clients</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none text-[#f5f1eb]">
                      {weddings.length}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">Active & delivered</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('leads')}
                    className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition hover:border-[#d4af72]/40 cursor-pointer"
                  >
                    <p className="text-[12px] font-medium text-[#8d867b]">Unread Leads</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none text-[#f5f1eb]">
                      {unreadLeads}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">{leads.length} total inquiries</p>
                  </button>
                  <div className="rounded-2xl border border-white/[0.09] bg-[#131318] p-4 shadow-[0_8px_24px_rgba(0,0,0,0.3)]">
                    <p className="text-[12px] font-medium text-[#8d867b]">Collected</p>
                    <p className="font-serif-display mt-1 text-[34px] leading-none text-[#f5f1eb]">
                      {formatINR(totalRevenue)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">Payments received</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingModalOpen(true)}
                    className="group rounded-2xl border border-[#d4af72]/30 bg-[#131318] p-4 text-left shadow-[0_8px_24px_rgba(0,0,0,0.3)] transition hover:border-[#d4af72]/70 hover:bg-[#191714] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[12px] font-medium text-[#d4af72]">Balance Due</p>
                      <span className="text-[10.5px] font-semibold text-[#edd4a6] opacity-80 group-hover:opacity-100">
                        View →
                      </span>
                    </div>
                    <p className="font-serif-display mt-1 text-[34px] leading-none text-[#f5f1eb]">
                      {formatINR(totalPending)}
                    </p>
                    <p className="mt-1 text-[11.5px] text-[#a59e94]">
                      {pendingClients.length === 0
                        ? 'All clients paid'
                        : `${pendingClients.length} client${
                            pendingClients.length > 1 ? 's' : ''
                          } pending · Click to view`}
                    </p>
                  </button>
                </div>

                {/* Search + Client List */}
                <div className="rounded-[22px] border border-white/[0.09] bg-[#131318] p-5 shadow-[0_14px_38px_rgba(40,24,16,0.04)] sm:p-6">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#a39d96]" />
                      <input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search client name, city, or wedding code…"
                        className="h-10 w-full rounded-full border border-white/[0.09] bg-[#101015] pl-10 pr-4 text-[13.5px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingClient(null);
                        setEditorOpen(true);
                      }}
                      className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-5 text-[13.5px] font-semibold text-white hover:brightness-110 cursor-pointer"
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
                          className="rounded-2xl border border-white/[0.09] bg-[#16161d]/80 p-4 transition hover:bg-[#101015]"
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
                                  <h3 className="text-[16.5px] font-semibold text-[#f5f1eb]">
                                    {w.couple}
                                  </h3>
                                  <span className="rounded-full bg-[#d4af72]/12 px-2.5 py-0.5 text-[11px] font-semibold text-[#d4af72] border border-[#d4af72]/30">
                                    {w.stage}
                                  </span>
                                </div>
                                <p className="text-[12.5px] text-[#9c958b]">
                                  {w.eventType} · {w.city} · {w.date} · {w.photoCount} photos
                                </p>
                                <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px]">
                                  <span className="rounded-full border border-white/[0.12] bg-[#131318] px-2.5 py-0.5 font-semibold text-[#edd4a6]">
                                    Code: {w.code}
                                  </span>
                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#131318] px-2.5 py-0.5 font-medium text-[#b8b0a5] border border-white/[0.12]">
                                    <Lock className="h-2.5 w-2.5" /> PIN: {w.pin}
                                  </span>
                                  <span className="font-medium text-[#b8b0a5]">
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
                                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-3.5 text-[12.5px] font-semibold text-white hover:brightness-110 cursor-pointer"
                              >
                                <Palette className="h-3.5 w-3.5 text-[#e8c896]" />
                                Edit & Design Cover
                              </button>
                              <label className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#131318] px-3.5 text-[12.5px] font-semibold text-[#edd4a6] hover:bg-white/[0.06]">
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
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#d4af72]/35 bg-[#d4af72]/12 px-3.5 text-[12.5px] font-semibold text-[#edd4a6] hover:bg-[#d4af72]/20 cursor-pointer"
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
                                className="inline-flex h-9 items-center gap-1 rounded-full border border-white/[0.12] bg-[#131318] px-3 text-[12.5px] font-medium text-[#edd4a6] cursor-pointer"
                              >
                                <Copy className="h-3.5 w-3.5" />
                              </button>
                              <Link
                                to={`/w/${w.code}`}
                                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/[0.12] bg-[#131318] px-3.5 text-[12.5px] font-semibold text-[#edd4a6] hover:bg-white/[0.06]"
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                                Album
                              </Link>
                            </div>
                          </div>

                          {/* Drive Link + Download Permission Switch right below each client */}
                          <div className="mt-3.5 flex flex-wrap items-center gap-2 border-t border-white/[0.09] pt-3">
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
                                  className={`inline-block h-3 w-3 transform rounded-full bg-[#131318] transition ${
                                    w.allowDownload ? 'translate-x-3.5' : 'translate-x-0.5'
                                  }`}
                                />
                              </span>
                            </button>

                            <HardDrive className="ml-1 h-4 w-4 shrink-0 text-[#d4af72]" />
                            <input
                              value={inlineDriveMap[w.id] ?? w.driveLink}
                              onChange={(e) =>
                                setInlineDriveMap((prev) => ({
                                  ...prev,
                                  [w.id]: e.target.value,
                                }))
                              }
                              placeholder="Paste this client's Google Drive link (https://drive.google.com/...)"
                              className="h-9 flex-1 min-w-[200px] rounded-xl border border-white/[0.12] bg-[#131318] px-3 text-[12.5px] outline-none focus:border-[#d4af72]"
                            />
                            <button
                              type="button"
                              onClick={() => saveInlineDriveLink(w.id)}
                              className="h-9 rounded-xl bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-3.5 text-[12px] font-semibold text-white hover:brightness-110 cursor-pointer"
                            >
                              Save Drive Link
                            </button>
                            {w.driveLink && (
                              <a
                                href={w.driveLink}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex h-9 items-center gap-1 rounded-xl border border-white/[0.12] bg-[#131318] px-3 text-[12px] font-semibold text-[#edd4a6]"
                              >
                                Open
                              </a>
                            )}
                          </div>

                          {uploadingForId === w.id && (
                            <div className="mt-3">
                              <div className="flex justify-between text-[11.5px] font-medium text-[#a59e94]">
                                <span>Applying logo watermark & backing up to Drive…</span>
                                <span>{uploadProgress}%</span>
                              </div>
                              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#131318]/[0.08]">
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
                <div className="rounded-[22px] border border-white/[0.09] bg-[#131318] p-6">
                  <h3 className="text-[16px] font-semibold text-[#f5f1eb]">
                    Connected Drive · {user.email}
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#9c958b]">
                    Each client album stores its own Google Drive folder link below so couples can download directly.
                  </p>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  {weddings.map((w) => (
                    <div key={w.id} className="rounded-2xl border border-white/[0.09] bg-[#131318] p-5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-[#f5f1eb]">{w.couple}</h4>
                        <span className="text-[11.5px] text-[#8d867b]">{w.photoCount} photos</span>
                      </div>
                      <p className="mt-1 truncate text-[12px] text-[#9c958b]">
                        {w.driveLink || 'No Google Drive link attached yet'}
                      </p>
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingClient(w);
                            setEditorOpen(true);
                          }}
                          className="rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-4 py-1.5 text-[12px] font-semibold text-white cursor-pointer"
                        >
                          Manage Drive Link
                        </button>
                        {w.driveLink && (
                          <a
                            href={w.driveLink}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-full border border-white/[0.12] px-4 py-1.5 text-[12px] font-semibold text-[#edd4a6]"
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
                          ? 'border-[#141414] bg-[#d4af72]/12'
                          : 'border-white/[0.09] bg-[#131318]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <h3 className="text-[15px] font-semibold text-[#f5f1eb]">{plan.name}</h3>
                          {isCurrent && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-2 py-0.5 text-[10px] font-semibold text-white">
                              <Sparkles className="h-2.5 w-2.5" /> Active
                            </span>
                          )}
                        </div>
                        <p className="font-serif-display mt-2 text-[38px] leading-none text-[#f5f1eb]">
                          {plan.price}
                        </p>
                        <p className="mt-1 text-[12px] text-[#a59e94]">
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
                        className="mt-5 h-10 w-full rounded-full border border-[#141414] bg-[#d4af72] text-[#0b0b0e] text-[13px] font-semibold text-white disabled:bg-transparent disabled:text-[#f5f1eb] cursor-pointer disabled:cursor-default"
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
                className="max-w-2xl space-y-4 rounded-[22px] border border-white/[0.09] bg-[#131318] p-6 sm:p-7"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Studio Name
                    </label>
                    <input
                      value={pStudio}
                      onChange={(e) => setPStudio(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Owner Name
                    </label>
                    <input
                      value={pOwner}
                      onChange={(e) => setPOwner(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Email / Gmail
                    </label>
                    <input
                      type="email"
                      value={pEmail}
                      onChange={(e) => setPEmail(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      WhatsApp Number
                    </label>
                    <input
                      value={pPhone}
                      onChange={(e) => setPPhone(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      City
                    </label>
                    <input
                      value={pCity}
                      onChange={(e) => setPCity(e.target.value)}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Instagram Username
                    </label>
                    <input
                      value={pInsta}
                      onChange={(e) => setPInsta(e.target.value.replace(/^@/, ''))}
                      placeholder="yourstudio"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                    Studio Bio
                  </label>
                  <textarea
                    rows={3}
                    value={pBio}
                    onChange={(e) => setPBio(e.target.value)}
                    className="w-full rounded-xl border border-white/[0.12] bg-[#101015] p-3.5 text-[14px] outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-7 py-2.5 text-[14px] font-semibold text-white hover:brightness-110 cursor-pointer"
                >
                  Save Profile
                </button>
              </motion.form>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* Pending Payments Breakdown Modal */}
      <AnimatePresence>
        {pendingModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
            onClick={() => setPendingModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-[640px] flex-col overflow-hidden rounded-[26px] border border-[#d4af72]/35 bg-[#131318] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-5">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d4af72]">
                    Payment Tracker
                  </p>
                  <h2 className="font-serif-display mt-0.5 text-[34px] leading-none text-[#f5f1eb]">
                    Pending Payments
                  </h2>
                  <p className="mt-1 text-[13px] text-[#a59e94]">
                    {pendingClients.length} client{pendingClients.length !== 1 ? 's' : ''} with balance due · Total{' '}
                    <strong className="text-[#edd4a6]">{formatINR(totalPending)}</strong>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPendingModalOpen(false)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 text-[#b8b0a5] hover:bg-white/[0.07] hover:text-[#f5f1eb] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-3 overflow-y-auto p-6">
                {pendingClients.length === 0 ? (
                  <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/10 p-8 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
                    <p className="font-serif-display mt-3 text-[28px] text-[#f5f1eb]">
                      All caught up!
                    </p>
                    <p className="mt-1 text-[13.5px] text-[#b8b0a5]">
                      Every client has cleared their full package balance.
                    </p>
                  </div>
                ) : (
                  pendingClients.map(({ wedding: w, due }) => {
                    const pct =
                      w.packageAmount > 0
                        ? Math.min(100, Math.round((w.paidAmount / w.packageAmount) * 100))
                        : 0;
                    const reminderMsg = `Hi ${w.couple}! Gentle reminder from ${user.studioName} — a balance of ${formatINR(
                      due
                    )} is pending for your ${w.eventType} (${w.city}). Thank you!`;
                    return (
                      <div
                        key={w.id}
                        className="rounded-2xl border border-white/[0.09] bg-[#0e0e12] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={w.coverImage}
                              alt={w.couple}
                              className="h-12 w-12 rounded-xl border border-white/10 object-cover"
                            />
                            <div>
                              <h3 className="text-[15.5px] font-semibold text-[#f5f1eb]">
                                {w.couple}
                              </h3>
                              <p className="text-[12px] text-[#8d867b]">
                                {w.eventType} · {w.city} · {w.date}
                              </p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8d867b]">
                              Pending
                            </p>
                            <p className="font-serif-display text-[30px] leading-none text-[#f08b82]">
                              {formatINR(due)}
                            </p>
                          </div>
                        </div>

                        <div className="mt-3">
                          <div className="mb-1 flex justify-between text-[11.5px] text-[#a59e94]">
                            <span>
                              Paid {formatINR(w.paidAmount)} of {formatINR(w.packageAmount)}
                            </span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-[#d4af72] to-[#edd4a6]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => markClientPaid(w.id)}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-3.5 text-[11.5px] font-bold text-[#0b0b0e] hover:brightness-110 cursor-pointer"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Mark Paid
                          </button>
                          <a
                            href={`https://wa.me/${(w.clientPhone || '').replace(
                              /\D/g,
                              ''
                            )}?text=${encodeURIComponent(reminderMsg)}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 text-[11.5px] font-semibold text-emerald-300 hover:bg-emerald-500/20"
                          >
                            <MessageCircle className="h-3.5 w-3.5" />
                            WhatsApp Reminder
                          </a>
                          <button
                            type="button"
                            onClick={() => {
                              setPendingModalOpen(false);
                              setEditingClient(w);
                              setEditorOpen(true);
                            }}
                            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-white/12 px-3.5 text-[11.5px] font-medium text-[#d4cdc3] hover:bg-white/[0.06] cursor-pointer"
                          >
                            Edit Client
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
