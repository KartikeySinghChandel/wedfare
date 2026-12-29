import { useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  ExternalLink,
  HardDrive,
  Image as ImageIcon,
  Link2,
  Palette,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  formatINR,
  generateWeddingCode,
  type ClientStage,
  type CoverDesign,
  type WeddingRecord,
} from '../../data/weddings';

interface ClientEditorModalProps {
  open: boolean;
  initial?: WeddingRecord | null;
  onClose: () => void;
  onSave: (record: WeddingRecord, isNew: boolean) => void;
}

const COVER_PRESETS = [
  '/images/wedding-hero-1.png',
  '/images/wedding-hero-2.png',
  '/images/wedding-landscape-1.png',
  '/images/wedding-event-1.png',
];

export default function ClientEditorModal({
  open,
  initial,
  onClose,
  onSave,
}: ClientEditorModalProps) {
  const isNew = !initial;
  const [tab, setTab] = useState<'details' | 'cover' | 'drive'>('details');

  const [couple, setCouple] = useState(initial?.couple || '');
  const [clientPhone, setClientPhone] = useState(initial?.clientPhone || '');
  const [clientEmail, setClientEmail] = useState(initial?.clientEmail || '');
  const [eventType, setEventType] = useState<WeddingRecord['eventType']>(
    initial?.eventType || 'Wedding'
  );
  const [city, setCity] = useState(initial?.city || '');
  const [date, setDate] = useState(initial?.date || 'Dec 2026');
  const [stage, setStage] = useState<ClientStage>(initial?.stage || 'Booked');
  const [packageAmount, setPackageAmount] = useState(String(initial?.packageAmount ?? 125000));
  const [paidAmount, setPaidAmount] = useState(String(initial?.paidAmount ?? 50000));
  const [pin, setPin] = useState(
    initial?.pin || String(Math.floor(1000 + Math.random() * 9000))
  );
  const [notes, setNotes] = useState(initial?.notes || '');

  // Cover designer state
  const [coverImage, setCoverImage] = useState(initial?.coverImage || COVER_PRESETS[0]);
  const [coverDesign, setCoverDesign] = useState<CoverDesign>(
    initial?.coverDesign || {
      theme: 'editorial',
      title: initial?.couple || 'Your Couple Name',
      subtitle: 'A Timeless Celebration',
      dateLine: `${initial?.city || 'Udaipur'} · ${initial?.date || '2026'}`,
      font: 'Instrument Serif',
      textColor: 'white',
      overlayOpacity: 0.45,
    }
  );

  // Google Drive links & download access state
  const [driveLink, setDriveLink] = useState(initial?.driveLink || '');
  const [rawDriveLink, setRawDriveLink] = useState(initial?.rawDriveLink || '');
  const [videoLink, setVideoLink] = useState(initial?.videoLink || '');
  const [allowDownload, setAllowDownload] = useState(initial?.allowDownload ?? true);

  function handleCoverUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setCoverImage(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const safeCouple = couple.trim() || 'Untitled Client';
    const code = initial?.code || generateWeddingCode(safeCouple);
    const record: WeddingRecord = {
      id: initial?.id || `w-${Date.now()}`,
      code,
      couple: safeCouple,
      clientPhone: clientPhone.trim(),
      clientEmail: clientEmail.trim(),
      eventType,
      city: city.trim() || 'India',
      date: date.trim() || '2026',
      stage,
      packageAmount: Number(packageAmount) || 0,
      paidAmount: Number(paidAmount) || 0,
      notes: notes.trim(),
      photoCount: initial?.photoCount ?? 6,
      statusTag: initial?.statusTag || 'Logo on',
      backupLabel: driveLink.trim() ? 'Drive saved' : initial?.backupLabel || 'Drive saved',
      pin: pin.trim() || '2026',
      coverImage,
      coverDesign: {
        ...coverDesign,
        title: coverDesign.title.trim() || safeCouple,
      },
      watermarkEnabled: initial?.watermarkEnabled ?? true,
      allowDownload,
      driveFolder:
        initial?.driveFolder ||
        `Google Drive / Aurelia / ${safeCouple.replace(/[^A-Za-z0-9]+/g, '-')}`,
      driveLink: driveLink.trim(),
      rawDriveLink: rawDriveLink.trim(),
      videoLink: videoLink.trim(),
      guestsNotified: initial?.guestsNotified ?? 0,
      photos:
        initial?.photos ||
        COVER_PRESETS.map((src, i) => ({
          id: `${code}-${i}`,
          src,
          title: `Highlight ${i + 1}`,
          eventTag: eventType,
          guestIds: ['me', 'couple'],
          liked: i === 0,
          watermarked: true,
          backedUp: true,
          timestamp: 'Just now',
        })),
    };
    onSave(record, isNew);
  }

  const balance = Math.max(0, (Number(packageAmount) || 0) - (Number(paidAmount) || 0));
  const previewTextColor =
    coverDesign.textColor === 'gold'
      ? 'text-[#f0cf99]'
      : coverDesign.textColor === 'ivory'
      ? 'text-[#fbf6ee]'
      : 'text-white';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
        >
          <motion.form
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            onSubmit={handleSubmit}
            className="flex max-h-[92vh] w-full max-w-[820px] flex-col overflow-hidden rounded-[26px] border border-white/[0.09] bg-[#131318] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
              <div>
                <h2 className="font-serif-display text-[32px] leading-none text-[#f5f1eb]">
                  {isNew ? 'New Client & Wedding' : `Edit ${initial?.couple}`}
                </h2>
                <p className="mt-0.5 text-[12.5px] text-[#8d867b]">
                  Client details, album cover designer, and Google Drive link in one place.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/[0.07] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Inner Tabs */}
            <div className="flex gap-1.5 border-b border-white/[0.08] bg-[#101015] px-6 py-2.5">
              {[
                { id: 'details' as const, label: '1. Client Details', icon: User },
                { id: 'cover' as const, label: '2. Album Cover Design', icon: Palette },
                { id: 'drive' as const, label: '3. Drive Link & Delivery', icon: HardDrive },
              ].map((t) => {
                const Icon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[13px] font-semibold transition cursor-pointer ${
                      tab === t.id
                        ? 'bg-[#d4af72] text-[#0b0b0e]'
                        : 'text-[#a59e94] hover:bg-white hover:text-[#f5f1eb]'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {tab === 'details' && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Couple / Client Name *
                    </label>
                    <input
                      required
                      value={couple}
                      onChange={(e) => {
                        setCouple(e.target.value);
                        if (isNew) {
                          setCoverDesign((prev) => ({
                            ...prev,
                            title: e.target.value || 'Your Couple Name',
                          }));
                        }
                      }}
                      placeholder="e.g. Nisha & Aarav"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14.5px] outline-none focus:border-[#d4af72] focus:bg-[#131318]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Phone / WhatsApp
                    </label>
                    <input
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none focus:border-[#d4af72]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Client Email / Gmail
                    </label>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="client@gmail.com"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none focus:border-[#d4af72]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Event Type
                    </label>
                    <select
                      value={eventType}
                      onChange={(e) =>
                        setEventType(e.target.value as WeddingRecord['eventType'])
                      }
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3 text-[14px] outline-none"
                    >
                      <option>Wedding</option>
                      <option>Pre-Wedding</option>
                      <option>Engagement</option>
                      <option>Reception</option>
                      <option>Birthday</option>
                      <option>Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Project Stage
                    </label>
                    <select
                      value={stage}
                      onChange={(e) => setStage(e.target.value as ClientStage)}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3 text-[14px] outline-none"
                    >
                      <option>Booked</option>
                      <option>Shooting</option>
                      <option>Editing</option>
                      <option>Delivered</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      City / Venue
                    </label>
                    <input
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        if (isNew) {
                          setCoverDesign((prev) => ({
                            ...prev,
                            dateLine: `${e.target.value || 'Venue'} · ${date}`,
                          }));
                        }
                      }}
                      placeholder="Udaipur Palace"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none focus:border-[#d4af72]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Event Date
                    </label>
                    <input
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        if (isNew) {
                          setCoverDesign((prev) => ({
                            ...prev,
                            dateLine: `${city || 'Venue'} · ${e.target.value}`,
                          }));
                        }
                      }}
                      placeholder="14 Feb 2027"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none focus:border-[#d4af72]"
                    />
                  </div>

                  {/* Payments */}
                  <div className="sm:col-span-2 grid gap-3 rounded-2xl border border-[#d4af72]/30 bg-[#d4af72]/12 p-4 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-[11.5px] font-semibold text-[#edd4a6]">
                        Package Price (₹)
                      </label>
                      <input
                        type="number"
                        value={packageAmount}
                        onChange={(e) => setPackageAmount(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#d4af72]/30 bg-[#131318] px-3 text-[14px] outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[11.5px] font-semibold text-[#edd4a6]">
                        Paid Amount (₹)
                      </label>
                      <input
                        type="number"
                        value={paidAmount}
                        onChange={(e) => setPaidAmount(e.target.value)}
                        className="h-10 w-full rounded-lg border border-[#d4af72]/30 bg-[#131318] px-3 text-[14px] outline-none"
                      />
                    </div>
                    <div className="flex flex-col justify-center">
                      <span className="text-[11.5px] font-semibold text-[#edd4a6]">
                        Balance Due
                      </span>
                      <span className="font-serif-display text-[28px] leading-tight text-[#f5f1eb]">
                        {formatINR(balance)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Couple Full-Album PIN
                    </label>
                    <input
                      maxLength={6}
                      value={pin}
                      onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] tracking-[0.2em] outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                      Private Studio Notes
                    </label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Special requests, deliverables…"
                      className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none"
                    />
                  </div>
                </div>
              )}

              {tab === 'cover' && (
                <div className="grid gap-6 lg:grid-cols-[1.15fr_0.85fr]">
                  {/* Live Cover Preview */}
                  <div>
                    <p className="mb-2 text-[12px] font-semibold text-[#b8b0a5]">
                      Live Album Cover Preview
                    </p>
                    <div
                      className={`relative aspect-[16/11] overflow-hidden rounded-[22px] border border-white/[0.12] bg-[#141414] shadow-lg ${
                        coverDesign.theme === 'framed' ? 'p-3 bg-[#f7f2ea]' : ''
                      }`}
                    >
                      <div className="relative h-full w-full overflow-hidden rounded-[16px]">
                        <img
                          src={coverImage}
                          alt="Cover preview"
                          className="h-full w-full object-cover"
                        />
                        <div
                          className="absolute inset-0"
                          style={{
                            background:
                              coverDesign.theme === 'minimal'
                                ? `linear-gradient(to top, rgba(251,250,248,0.88), rgba(0,0,0,${
                                    coverDesign.overlayOpacity * 0.35
                                  }))`
                                : `rgba(0,0,0,${coverDesign.overlayOpacity})`,
                          }}
                        />
                        <div
                          style={{ fontFamily: `"${coverDesign.font}", Georgia, serif` }}
                          className={`absolute inset-0 flex flex-col justify-center p-6 text-center ${
                            coverDesign.theme === 'minimal'
                              ? 'justify-end pb-8 text-[#f5f1eb]'
                              : coverDesign.theme === 'editorial'
                              ? 'items-start justify-end text-left'
                              : 'items-center'
                          } ${coverDesign.theme === 'minimal' ? '' : previewTextColor}`}
                        >
                          {coverDesign.theme === 'framed' && (
                            <span className="mb-3 h-px w-12 bg-current opacity-60" />
                          )}
                          <p className="font-sans text-[10px] font-semibold uppercase tracking-[0.26em] opacity-85">
                            {coverDesign.dateLine}
                          </p>
                          <h3 className="mt-1.5 text-[clamp(30px,4vw,44px)] leading-[1.02]">
                            {coverDesign.title || couple || 'Couple Name'}
                          </h3>
                          <p className="mt-1.5 text-[15px] italic opacity-90">
                            {coverDesign.subtitle}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Photo Picker */}
                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      {COVER_PRESETS.map((src) => (
                        <button
                          key={src}
                          type="button"
                          onClick={() => setCoverImage(src)}
                          className={`relative h-12 w-12 overflow-hidden rounded-xl border-2 cursor-pointer ${
                            coverImage === src ? 'border-[#1b1b1b]' : 'border-transparent'
                          }`}
                        >
                          <img src={src} alt="Preset" className="h-full w-full object-cover" />
                          {coverImage === src && (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/30 text-white">
                              <Check className="h-4 w-4" />
                            </span>
                          )}
                        </button>
                      ))}
                      <label className="inline-flex h-12 cursor-pointer items-center gap-1.5 rounded-xl border border-dashed border-white/20 bg-[#101015] px-3.5 text-[12px] font-semibold text-[#b8b0a5] hover:border-[#1b1b1b]">
                        <Upload className="h-3.5 w-3.5" />
                        Upload cover
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleCoverUpload}
                        />
                      </label>
                    </div>
                  </div>

                  {/* Controls */}
                  <div className="space-y-3.5">
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#b8b0a5]">
                        Cover Layout Theme
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            ['editorial', 'Royal Editorial'],
                            ['minimal', 'Minimal Ivory'],
                            ['cinematic', 'Cinematic Center'],
                            ['framed', 'Golden Framed'],
                          ] as const
                        ).map(([id, label]) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setCoverDesign({ ...coverDesign, theme: id })}
                            className={`rounded-xl border px-3 py-2 text-[12px] font-semibold transition cursor-pointer ${
                              coverDesign.theme === id
                                ? 'border-[#1b1b1b] bg-[#d4af72] text-[#0b0b0e]'
                                : 'border-white/[0.12] bg-[#101015] text-[#b8b0a5]'
                            }`}
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#b8b0a5]">
                        Cover Title
                      </label>
                      <input
                        value={coverDesign.title}
                        onChange={(e) =>
                          setCoverDesign({ ...coverDesign, title: e.target.value })
                        }
                        className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3 text-[13.5px] outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#b8b0a5]">
                        Subtitle / Story Line
                      </label>
                      <input
                        value={coverDesign.subtitle}
                        onChange={(e) =>
                          setCoverDesign({ ...coverDesign, subtitle: e.target.value })
                        }
                        className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3 text-[13.5px] outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12px] font-semibold text-[#b8b0a5]">
                        Date & Venue Line
                      </label>
                      <input
                        value={coverDesign.dateLine}
                        onChange={(e) =>
                          setCoverDesign({ ...coverDesign, dateLine: e.target.value })
                        }
                        className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3 text-[13.5px] outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#b8b0a5]">
                          Font Style
                        </label>
                        <select
                          value={coverDesign.font}
                          onChange={(e) =>
                            setCoverDesign({
                              ...coverDesign,
                              font: e.target.value as CoverDesign['font'],
                            })
                          }
                          className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-2 text-[12.5px]"
                        >
                          <option>Instrument Serif</option>
                          <option>Playfair Display</option>
                          <option>Newsreader</option>
                        </select>
                      </div>
                      <div>
                        <label className="mb-1 block text-[12px] font-semibold text-[#b8b0a5]">
                          Text Color
                        </label>
                        <select
                          value={coverDesign.textColor}
                          onChange={(e) =>
                            setCoverDesign({
                              ...coverDesign,
                              textColor: e.target.value as CoverDesign['textColor'],
                            })
                          }
                          className="h-10 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-2 text-[12.5px]"
                        >
                          <option value="white">White</option>
                          <option value="gold">Champagne Gold</option>
                          <option value="ivory">Warm Ivory</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-[12px] font-semibold text-[#b8b0a5]">
                        <span>Overlay Darkness</span>
                        <span>{Math.round(coverDesign.overlayOpacity * 100)}%</span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={0.85}
                        step={0.05}
                        value={coverDesign.overlayOpacity}
                        onChange={(e) =>
                          setCoverDesign({
                            ...coverDesign,
                            overlayOpacity: parseFloat(e.target.value),
                          })
                        }
                        className="mt-2 w-full accent-[#d4af72]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {tab === 'drive' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-white/[0.09] bg-[#101015] p-5">
                    <div className="flex items-center gap-2 text-[#f5f1eb]">
                      <Link2 className="h-4 w-4 text-[#d4af72]" />
                      <h3 className="text-[15px] font-semibold">
                        Client Google Drive Folder Link
                      </h3>
                    </div>
                    <p className="mt-1 text-[13px] text-[#9c958b]">
                      Paste this client’s Google Drive folder link here so they can access & download directly from their album page.
                    </p>
                    <div className="mt-3 flex gap-2">
                      <input
                        type="url"
                        value={driveLink}
                        onChange={(e) => setDriveLink(e.target.value)}
                        placeholder="https://drive.google.com/drive/folders/..."
                        className="h-11 flex-1 rounded-xl border border-white/[0.12] bg-[#131318] px-4 text-[14px] outline-none focus:border-[#d4af72]"
                      />
                      {driveLink && (
                        <a
                          href={driveLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex h-11 items-center gap-1.5 rounded-xl border border-white/[0.12] bg-[#131318] px-4 text-[13px] font-semibold text-[#f5f1eb] hover:bg-white/[0.07]"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Open
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                        RAW Photos Drive Link (Optional)
                      </label>
                      <input
                        type="url"
                        value={rawDriveLink}
                        onChange={(e) => setRawDriveLink(e.target.value)}
                        placeholder="https://drive.google.com/..."
                        className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none focus:border-[#d4af72]"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-[12.5px] font-semibold text-[#d4cdc3]">
                        Highlight Film / YouTube Link (Optional)
                      </label>
                      <input
                        type="url"
                        value={videoLink}
                        onChange={(e) => setVideoLink(e.target.value)}
                        placeholder="https://youtu.be/..."
                        className="h-11 w-full rounded-xl border border-white/[0.12] bg-[#101015] px-3.5 text-[14px] outline-none focus:border-[#d4af72]"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#d4af72]/30 bg-[#d4af72]/12 p-4">
                    <div>
                      <h4 className="text-[14px] font-semibold text-[#f5f1eb]">
                        Allow Client to Download Photos
                      </h4>
                      <p className="mt-0.5 text-[12.5px] text-[#a59e94]">
                        Turn OFF for View Only mode — client can see & heart photos but cannot download files or open Drive links.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setAllowDownload((v) => !v)}
                      className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-full px-4 text-[12.5px] font-semibold transition cursor-pointer ${
                        allowDownload
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#d4af72] text-[#0b0b0e]'
                      }`}
                    >
                      {allowDownload ? 'Download ON' : 'View Only'}
                    </button>
                  </div>

                  <div className="flex items-center gap-3 rounded-2xl border border-dashed border-white/20 bg-[#d4af72]/10 p-5 text-[13px] text-[#a59e94]">
                    <ImageIcon className="h-5 w-5 shrink-0 text-[#d4af72]" />
                    <span>
                      After saving, you can also upload watermarked photos straight from this client’s card on the Dashboard.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#101015] px-6 py-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-white/[0.12] bg-[#131318] px-5 py-2.5 text-[13.5px] font-semibold text-[#b8b0a5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-7 py-2.5 text-[14px] font-semibold text-white transition hover:brightness-110 cursor-pointer"
              >
                {isNew ? 'Create Client & Save Album' : 'Save Changes'}
              </button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
