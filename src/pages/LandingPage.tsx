import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Menu,
  MessageCircle,
  Minus,
  QrCode,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AppStagePreview from '../components/AppStagePreview';
import AureliaLogo from '../components/AureliaLogo';
import HeroClientShowcase, { ClientGalleryMarquee } from '../components/HeroShowcase';
import QrScannerModal from '../components/QrScannerModal';
import {
  COMPARISON_ROWS,
  PLANS,
  parseWeddingCode,
  type LeadRecord,
  type WeddingRecord,
} from '../data/weddings';

interface LandingPageProps {
  weddings: WeddingRecord[];
  onAddLead: (lead: LeadRecord) => void;
}

export default function LandingPage({ weddings, onAddLead }: LandingPageProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [guestCode, setGuestCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  // Direct inquiry state
  const [inqName, setInqName] = useState('');
  const [inqPhone, setInqPhone] = useState('');
  const [inqEmail, setInqEmail] = useState('');
  const [inqEvent, setInqEvent] = useState('Wedding');
  const [inqDate, setInqDate] = useState('');
  const [inqMessage, setInqMessage] = useState('');
  const [inqSent, setInqSent] = useState(false);

  function handleFindPhotos() {
    const parsed = parseWeddingCode(guestCode);
    if (!parsed) {
      setCodeError('That code doesn’t look right — please check it.');
      return;
    }
    setCodeError('');
    navigate(`/w/${encodeURIComponent(parsed)}`);
  }

  function handleSendInquiry(e: React.FormEvent) {
    e.preventDefault();
    if (!inqName.trim() || !inqMessage.trim()) return;
    const now = new Date().toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
    });
    const lead: LeadRecord = {
      id: `lead-${Date.now()}`,
      name: inqName.trim(),
      phone: inqPhone.trim() || '+91 98000 00000',
      email: inqEmail.trim(),
      eventType: inqEvent,
      eventDate: inqDate.trim() || 'TBD',
      city: 'India',
      budget: 'Inquiry',
      status: 'New',
      source: 'Website Inquiry',
      unread: true,
      createdAt: 'Just now',
      messages: [
        { id: `msg-${Date.now()}`, sender: 'client', text: inqMessage.trim(), time: now },
      ],
    };
    onAddLead(lead);
    setInqSent(true);
    setInqName('');
    setInqPhone('');
    setInqEmail('');
    setInqDate('');
    setInqMessage('');
  }

  return (
    <div className="min-h-screen text-[#f5f1eb]">
      {/* Sticky Obsidian Glass Navigation */}
      <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#0b0b0e]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between px-6 py-4">
          <Link to="/">
            <AureliaLogo />
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <a href="#product" className="text-[13.5px] font-medium text-[#b8b0a5] transition hover:text-[#edd4a6]">
              Atelier
            </a>
            <a href="#plans" className="text-[13.5px] font-medium text-[#b8b0a5] transition hover:text-[#edd4a6]">
              Pricing
            </a>
            <a href="#compare" className="text-[13.5px] font-medium text-[#b8b0a5] transition hover:text-[#edd4a6]">
              Compare
            </a>
            <a href="#connect" className="text-[13.5px] font-medium text-[#b8b0a5] transition hover:text-[#edd4a6]">
              Inquire
            </a>
            <Link to="/client" className="text-[13.5px] font-semibold text-[#d4af72] transition hover:text-[#f5e6c8]">
              Client Portal
            </Link>
            <Link to="/login" className="text-[13.5px] font-medium text-[#f5f1eb] transition hover:text-[#edd4a6]">
              Studio Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-5 py-2.5 text-[13.5px] font-bold text-[#0b0b0e] shadow-[0_8px_24px_rgba(212,175,114,0.28)] transition hover:brightness-110"
            >
              Start Free
            </Link>
          </nav>

          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-[#131318] text-[#f5f1eb] md:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden border-t border-white/10 bg-[#111116] md:hidden"
            >
              <div className="flex flex-col px-6 py-4 space-y-1">
                {[
                  { label: 'Atelier', href: '#product' },
                  { label: 'Pricing', href: '#plans' },
                  { label: 'Compare', href: '#compare' },
                  { label: 'Inquire', href: '#connect' },
                ].map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="py-2.5 text-[15px] font-medium text-[#d4cdc3]"
                  >
                    {l.label}
                  </a>
                ))}
                <Link to="/client" onClick={() => setMenuOpen(false)} className="py-2.5 text-[15px] font-semibold text-[#d4af72]">
                  Client Portal
                </Link>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="py-2.5 text-[15px] font-medium text-[#f5f1eb]">
                  Studio Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] py-3 text-center text-[15px] font-bold text-[#0b0b0e]"
                >
                  Start Free
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="mx-auto max-w-[1120px] px-6 pb-24">
        {/* HERO SECTION */}
        <section className="pt-16 text-center sm:pt-24">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full border border-[#d4af72]/35 bg-[#d4af72]/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#edd4a6] backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#d4af72]" />
            <span>Private Photography Delivery Atelier</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-display mx-auto mt-8 max-w-[12.5em] text-[clamp(50px,8vw,96px)] font-normal leading-[0.94] tracking-[-0.03em] text-[#f5f1eb]"
          >
            Crafted for studios that deliver{' '}
            <span className="italic gold-shimmer">unforgettable galleries.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.18 }}
            className="mx-auto mt-7 max-w-[660px] text-[15.5px] leading-[1.8] text-[#a59e94]"
          >
            Bespoke album covers &nbsp;·&nbsp; AI selfie discovery &nbsp;·&nbsp; Printable QR cards &nbsp;·&nbsp; Download control &nbsp;·&nbsp; Integrated Leads CRM &nbsp;·&nbsp; Drive Vault
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.26 }}
            className="mt-9 flex flex-wrap justify-center gap-3.5"
          >
            <Link
              to="/register"
              className="inline-flex h-[52px] min-w-[180px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-7 text-[15px] font-bold text-[#0b0b0e] shadow-[0_14px_34px_rgba(212,175,114,0.28)] transition hover:-translate-y-0.5 hover:brightness-110"
            >
              Launch Your Studio <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/client"
              className="inline-flex h-[52px] min-w-[180px] items-center justify-center rounded-full border border-white/20 bg-[#15151b]/80 px-7 text-[15px] font-semibold text-[#f5f1eb] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-[#d4af72]/60"
            >
              Preview Client Portal
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-6 text-[13.5px] text-[#8d867b]"
          >
            <span className="tracking-[0.14em] text-[#d4af72]">★★★★★</span> &nbsp; First wedding complimentary &nbsp;·&nbsp; Plans from ₹399/month
          </motion.div>

          <HeroClientShowcase />
          <AppStagePreview weddings={weddings} />
        </section>

        <ClientGalleryMarquee />

        {/* ONE ATELIER SECTION */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-28"
        >
          <div className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-[#d4af72]">
            One Atelier
          </div>
          <h2 className="font-serif-display mx-auto mt-3 max-w-[15em] text-center text-[clamp(38px,5.2vw,60px)] font-normal leading-[1.02] text-[#f5f1eb]">
            Every client touchpoint, elevated.
          </h2>
          <div className="luxury-card mt-12 grid gap-8 rounded-[26px] p-8 md:grid-cols-2 md:p-12">
            <div>
              <h3 className="font-serif-display text-[36px] italic font-normal leading-tight text-[#edd4a6]">
                Stop juggling five disconnected tools.
              </h3>
              <p className="mt-4 text-[15px] leading-[1.8] text-[#a59e94]">
                Design bespoke album covers, attach Google Drive links, lock or unlock downloads per client, enforce Instagram follow gates on guests, and manage every inquiry in one luxury workspace.
              </p>
            </div>
            <ul className="space-y-4 text-[15px] text-[#dfd8cd]">
              {[
                'Guests discover their own photos with one quick selfie.',
                'Per-client View Only / Download ON switch for total control.',
                'Scannable printable QR cards exported in 4K PNG.',
                'Mandatory Instagram follow gate for client & guest portals.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#d4af72]/40 bg-[#d4af72]/15 text-[#d4af72]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* WORKFLOW */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-28"
        >
          <div className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-[#d4af72]">
            The Workflow
          </div>
          <h2 className="font-serif-display mt-3 text-center text-[clamp(38px,5.2vw,60px)] font-normal leading-[1.02] text-[#f5f1eb]">
            Effortless from booking to heirloom delivery.
          </h2>
          <div className="luxury-card mt-10 divide-y divide-white/[0.07] overflow-hidden rounded-[26px]">
            {[
              {
                num: '01',
                title: 'Capture inquiries in your Leads CRM',
                desc: 'Prospective couples message you directly from your site. Reply inside your inbox and convert them into full client portals in one click.',
              },
              {
                num: '02',
                title: 'Design the cover & brand every frame',
                desc: 'Craft a signature album cover, drag your logo onto dual boards, attach Google Drive links, and toggle download access anytime.',
              },
              {
                num: '03',
                title: 'Deliver with a printable QR card',
                desc: 'Hand couples a luxury QR card. Guests follow your Instagram, take one selfie, and immediately relive every moment they appear in.',
              },
            ].map((step) => (
              <motion.article
                key={step.num}
                whileHover={{ backgroundColor: 'rgba(255,255,255,0.025)' }}
                className="grid items-start gap-4 p-7 transition sm:grid-cols-[96px_1fr] sm:p-9"
              >
                <em className="font-serif-display text-[44px] leading-none text-[#d4af72] not-italic">
                  {step.num}
                </em>
                <div>
                  <h3 className="text-[18px] font-semibold text-[#f5f1eb]">{step.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#a59e94]">{step.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* GUEST ACCESS */}
        <motion.section
          id="guest"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-28 text-center"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#d4af72]">
            Guest Access
          </div>
          <h2 className="font-serif-display mt-3 text-[clamp(38px,5.2vw,60px)] font-normal leading-[1.02] text-[#f5f1eb]">
            Have an invitation code?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] text-[#a59e94]">
            Enter the code from your printed venue card or scan the QR directly.
          </p>

          <div className="luxury-gold-border mx-auto mt-9 max-w-[450px] rounded-[26px] bg-[#131318] p-7">
            <input
              value={guestCode}
              onChange={(e) => {
                setGuestCode(e.target.value.toUpperCase());
                setCodeError('');
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleFindPhotos()}
              maxLength={24}
              placeholder="ANVI-9SJV"
              autoComplete="off"
              spellCheck={false}
              className="h-12 w-full rounded-full border border-white/15 bg-[#0b0b0e] px-5 text-center text-[15px] font-semibold tracking-[0.16em] text-[#f5f1eb] outline-none placeholder:text-[#5d574f] focus:border-[#d4af72]"
            />

            <div className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleFindPhotos}
                className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-5 text-[14.5px] font-bold text-[#0b0b0e] transition hover:brightness-110 cursor-pointer"
              >
                Find my photos
              </button>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/15 bg-[#1b1b23] px-5 text-[14.5px] font-semibold text-[#f5f1eb] hover:border-[#d4af72]/50 cursor-pointer"
              >
                <QrCode className="h-4 w-4 text-[#d4af72]" />
                Scan QR
              </button>
            </div>

            {codeError && (
              <p className="mt-3 text-[13px] font-medium text-rose-400">{codeError}</p>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {['ANVI-9SJV', 'MEHR-4KLP', 'RIYA-8BDY'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => navigate(`/w/${sample}`)}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-[#b8b0a5] transition hover:border-[#d4af72]/45 hover:text-[#edd4a6] cursor-pointer"
                >
                  Try {sample}
                </button>
              ))}
            </div>

            <p className="mt-4 text-[13px] text-[#8d867b]">
              Returning client?{' '}
              <Link to="/guest-login" className="font-semibold text-[#edd4a6] underline underline-offset-4">
                Sign in with OTP
              </Link>
            </p>
          </div>
        </motion.section>

        {/* PRICING */}
        <motion.section
          id="plans"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="mt-28"
        >
          <div className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-[#d4af72]">
            Memberships
          </div>
          <h2 className="font-serif-display mt-3 text-center text-[clamp(38px,5.2vw,60px)] font-normal leading-[1.02] text-[#f5f1eb]">
            Simple, transparent atelier pricing.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-[15px] text-[#a59e94]">
            Your first wedding is complimentary. Upgrade only when your studio scales.
          </p>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => (
              <motion.article
                key={plan.id}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 300, damping: 24 }}
                className={`relative flex flex-col justify-between rounded-[22px] p-6 ${
                  plan.highlight ? 'luxury-gold-border bg-[#191714]' : 'luxury-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#f5f1eb]">{plan.name}</h3>
                    {plan.badge && (
                      <span className="rounded-full bg-[#d4af72] px-2.5 py-0.5 text-[10px] font-bold text-[#0b0b0e]">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <div className="font-serif-display mt-4 text-[46px] leading-none text-[#f5f1eb]">
                    {plan.price}
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-[#a59e94]">
                    {plan.subtitle} · {plan.period}
                  </p>
                  <ul className="mt-5 space-y-2.5 text-[12.5px] text-[#c7c0b5]">
                    {plan.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d4af72]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/register"
                  className="mt-6 inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#edd4a6] transition hover:gap-2.5"
                >
                  Begin trial <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* COMPARE TABLE */}
        <motion.section
          id="compare"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="mt-28"
        >
          <div className="text-center text-[11px] font-semibold uppercase tracking-[0.26em] text-[#d4af72]">
            Compare
          </div>
          <h2 className="font-serif-display mt-3 text-center text-[clamp(38px,5.2vw,60px)] font-normal leading-[1.02] text-[#f5f1eb]">
            Aurelia vs the rest
          </h2>

          <div className="luxury-card mt-10 overflow-x-auto rounded-[22px]">
            <table className="w-full min-w-[680px] border-collapse">
              <thead>
                <tr>
                  <th className="border-b border-white/10 bg-[#0e0e12] px-5 py-4 text-left text-[13px] font-semibold text-[#a59e94]">
                    Capability
                  </th>
                  <th className="border-b border-[#d4af72]/40 bg-[#d4af72] px-5 py-4 text-center text-[13.5px] font-bold text-[#0b0b0e]">
                    Aurelia
                  </th>
                  <th className="border-b border-white/10 bg-[#0e0e12] px-5 py-4 text-center text-[13px] font-semibold text-[#a59e94]">
                    Samaro
                  </th>
                  <th className="border-b border-white/10 bg-[#0e0e12] px-5 py-4 text-center text-[13px] font-semibold text-[#a59e94]">
                    Kwikpic
                  </th>
                  <th className="border-b border-white/10 bg-[#0e0e12] px-5 py-4 text-center text-[13px] font-semibold text-[#a59e94]">
                    FotoOwl
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="border-b border-white/[0.06] last:border-b-0">
                    <td className="px-5 py-3.5 text-left text-[14px] font-medium text-[#f5f1eb]">
                      {row.feature}
                    </td>
                    <td className="bg-[#d4af72]/[0.08] px-5 py-3.5 text-center text-[13.5px] font-semibold text-[#edd4a6]">
                      {row.wedface.text}
                    </td>
                    {[row.samaro, row.kwikpic, row.fotoowl].map((cell, idx) => (
                      <td
                        key={idx}
                        className={`px-5 py-3.5 text-center text-[13px] ${
                          cell.tone === 'yes'
                            ? 'text-emerald-400'
                            : cell.tone === 'no'
                            ? 'text-rose-400/80'
                            : 'text-[#a59e94]'
                        }`}
                      >
                        {cell.text === 'No' ? (
                          <span className="inline-flex items-center gap-1">
                            <Minus className="h-3.5 w-3.5" /> No
                          </span>
                        ) : (
                          cell.text
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.section>

        {/* CONNECT WITH US */}
        <motion.section
          id="connect"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.7 }}
          className="mt-28"
        >
          <div className="luxury-gold-border grid gap-8 overflow-hidden rounded-[28px] bg-[#131318] p-7 md:grid-cols-[0.95fr_1.05fr] md:p-11">
            <div className="flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full border border-[#d4af72]/35 bg-[#d4af72]/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#edd4a6]">
                  <MessageCircle className="h-3 w-3" />
                  Direct Concierge
                </div>
                <h2 className="font-serif-display mt-4 text-[clamp(38px,4.8vw,56px)] font-normal leading-[1.02] text-[#f5f1eb]">
                  Begin a conversation with our atelier.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-[#a59e94]">
                  Every message submitted here goes straight into the Studio Panel’s <strong className="text-[#f5f1eb]">Leads CRM</strong> for instant two-way replies.
                </p>
              </div>
              <div className="mt-6 rounded-2xl border border-white/10 bg-[#0b0b0e] p-4 text-[13px] text-[#a59e94]">
                <strong className="block text-[#edd4a6]">Live CRM Connected</strong>
                Open Studio Login → Leads to view and reply directly to every inquiry.
              </div>
            </div>

            <div>
              {inqSent ? (
                <div className="flex h-full flex-col items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-8 text-center">
                  <CheckCircle2 className="h-10 w-10 text-emerald-400" />
                  <h3 className="font-serif-display mt-3 text-[34px] text-[#f5f1eb]">
                    Message received
                  </h3>
                  <p className="mt-1.5 text-[14px] text-[#b8b0a5]">
                    Your inquiry is now live inside the Studio <strong>Leads</strong> inbox.
                  </p>
                  <button
                    type="button"
                    onClick={() => setInqSent(false)}
                    className="mt-5 rounded-full bg-[#d4af72] px-6 py-2.5 text-[13px] font-bold text-[#0b0b0e] cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSendInquiry} className="space-y-3.5">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      required
                      value={inqName}
                      onChange={(e) => setInqName(e.target.value)}
                      placeholder="Your name / Couple name *"
                      className="h-11 rounded-xl border border-white/12 bg-[#0b0b0e] px-4 text-[14px] text-[#f5f1eb] outline-none placeholder:text-[#666057] focus:border-[#d4af72]"
                    />
                    <input
                      value={inqPhone}
                      onChange={(e) => setInqPhone(e.target.value)}
                      placeholder="WhatsApp / Phone number"
                      className="h-11 rounded-xl border border-white/12 bg-[#0b0b0e] px-4 text-[14px] text-[#f5f1eb] outline-none placeholder:text-[#666057] focus:border-[#d4af72]"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-3">
                    <input
                      type="email"
                      value={inqEmail}
                      onChange={(e) => setInqEmail(e.target.value)}
                      placeholder="Email / Gmail"
                      className="h-11 rounded-xl border border-white/12 bg-[#0b0b0e] px-4 text-[14px] text-[#f5f1eb] outline-none placeholder:text-[#666057] focus:border-[#d4af72]"
                    />
                    <select
                      value={inqEvent}
                      onChange={(e) => setInqEvent(e.target.value)}
                      className="h-11 rounded-xl border border-white/12 bg-[#0b0b0e] px-3 text-[13.5px] text-[#f5f1eb] outline-none"
                    >
                      <option>Wedding</option>
                      <option>Pre-Wedding</option>
                      <option>Engagement</option>
                      <option>Reception</option>
                      <option>Birthday</option>
                    </select>
                    <input
                      value={inqDate}
                      onChange={(e) => setInqDate(e.target.value)}
                      placeholder="Event date"
                      className="h-11 rounded-xl border border-white/12 bg-[#0b0b0e] px-3.5 text-[14px] text-[#f5f1eb] outline-none placeholder:text-[#666057] focus:border-[#d4af72]"
                    />
                  </div>
                  <textarea
                    required
                    rows={3}
                    value={inqMessage}
                    onChange={(e) => setInqMessage(e.target.value)}
                    placeholder="Share your venue, dates, or vision…"
                    className="w-full rounded-xl border border-white/12 bg-[#0b0b0e] p-4 text-[14px] text-[#f5f1eb] outline-none placeholder:text-[#666057] focus:border-[#d4af72]"
                  />
                  <button
                    type="submit"
                    className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[15px] font-bold text-[#0b0b0e] transition hover:brightness-110 cursor-pointer"
                  >
                    <Send className="h-4 w-4" />
                    Send direct message
                  </button>
                </form>
              )}
            </div>
          </div>
        </motion.section>

        {/* CLOSING CTA */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="luxury-card mt-28 rounded-[30px] px-6 py-20 text-center"
        >
          <h2 className="font-serif-display text-[clamp(40px,5.8vw,68px)] font-normal leading-[0.98] text-[#f5f1eb]">
            Your first wedding is{' '}
            <span className="italic gold-shimmer">on the house.</span>
          </h2>
          <p className="mt-4 text-[15.5px] text-[#a59e94]">
            Designed for photographers who treat every delivery as art.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3.5">
            <Link
              to="/register"
              className="inline-flex h-[52px] min-w-[180px] items-center justify-center rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-7 text-[15px] font-bold text-[#0b0b0e]"
            >
              Create Studio Account
            </Link>
            <Link
              to="/login"
              className="inline-flex h-[52px] min-w-[180px] items-center justify-center rounded-full border border-white/20 px-7 text-[15px] font-semibold text-[#f5f1eb] hover:border-[#d4af72]/60"
            >
              Studio Login
            </Link>
          </div>
        </motion.section>
      </main>

      <footer className="border-t border-white/[0.07] px-6 py-10 text-center">
        <AureliaLogo size="sm" className="justify-center" />
        <p className="mt-3 text-[12.5px] text-[#716b62]">
          © 2026 Aurelia Atelier — bespoke photo delivery & client management.
        </p>
      </footer>

      <a
        href="#connect"
        aria-label="Message studio"
        className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-5 py-3 text-[13.5px] font-bold text-[#0b0b0e] shadow-[0_14px_34px_rgba(212,175,114,0.32)] transition hover:-translate-y-0.5"
      >
        <MessageCircle className="h-4 w-4" />
        <span className="hidden sm:inline">Concierge</span>
      </a>

      <QrScannerModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
