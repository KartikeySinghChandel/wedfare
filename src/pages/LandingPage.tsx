import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Menu,
  Minus,
  QrCode,
  Sparkles,
  X,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import AppStagePreview from '../components/AppStagePreview';
import HeroClientShowcase, { ClientGalleryMarquee } from '../components/HeroShowcase';
import QrScannerModal from '../components/QrScannerModal';
import {
  COMPARISON_ROWS,
  PLANS,
  parseWeddingCode,
  type WeddingRecord,
} from '../data/weddings';

interface LandingPageProps {
  weddings: WeddingRecord[];
}

export default function LandingPage({ weddings }: LandingPageProps) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [guestCode, setGuestCode] = useState('');
  const [codeError, setCodeError] = useState('');
  const [qrOpen, setQrOpen] = useState(false);

  function handleFindPhotos() {
    const parsed = parseWeddingCode(guestCode);
    if (!parsed) {
      setCodeError('That code doesn’t look right — please check it.');
      return;
    }
    setCodeError('');
    navigate(`/w/${encodeURIComponent(parsed)}`);
  }

  return (
    <div className="min-h-screen text-[#1a1a1a]">
      {/* Sticky Glassmorphic Topbar */}
      <header className="sticky top-0 z-40 border-b border-[#efeae6]/60 bg-[#fbfaf8]/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1060px] items-center justify-between px-6 py-4 sm:px-7">
          <Link
            to="/"
            className="font-serif-display text-[32px] italic leading-none tracking-[-0.03em] text-[#161616]"
          >
            WedFace
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            <a href="#product" className="text-[14.5px] font-medium text-[#3a3a3a] transition hover:text-[#141414]">
              Product
            </a>
            <a href="#plans" className="text-[14.5px] font-medium text-[#3a3a3a] transition hover:text-[#141414]">
              Pricing
            </a>
            <a href="#compare" className="text-[14.5px] font-medium text-[#3a3a3a] transition hover:text-[#141414]">
              Compare
            </a>
            <Link to="/login" className="text-[14.5px] font-medium text-[#3a3a3a] transition hover:text-[#141414]">
              Login
            </Link>
            <Link
              to="/register"
              className="rounded-full bg-[#1b1b1b] px-4 py-2.5 text-[14px] font-medium text-white transition hover:bg-[#303030]"
            >
              Try for free
            </Link>
          </nav>

          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMenuOpen((v) => !v)}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#ece7e2] bg-white md:hidden cursor-pointer"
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
              className="overflow-hidden border-t border-[#efeae6] bg-white md:hidden"
            >
              <div className="flex flex-col px-6 py-3">
                {[
                  { label: 'Product', href: '#product' },
                  { label: 'Pricing', href: '#plans' },
                  { label: 'Compare', href: '#compare' },
                ].map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    onClick={() => setMenuOpen(false)}
                    className="py-3 text-[15px] font-medium text-[#222]"
                  >
                    {l.label}
                  </a>
                ))}
                <Link to="/login" onClick={() => setMenuOpen(false)} className="py-3 text-[15px] font-medium text-[#222]">
                  Login
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="mt-2 rounded-full bg-[#1b1b1b] py-3 text-center text-[15px] font-semibold text-white"
                >
                  Try for free
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <main className="mx-auto max-w-[1060px] px-6 pb-20 sm:px-7">
        {/* Hero Section */}
        <section className="pt-14 text-center sm:pt-20">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="inline-flex items-center gap-2 rounded-full border border-black/[0.05] bg-white/85 px-4 py-1.5 text-[11px] font-semibold tracking-[0.18em] text-[#6f6a64] shadow-sm backdrop-blur-sm"
          >
            <Sparkles className="h-3 w-3 text-[#a88248]" />
            <span>ONE UPLOAD &nbsp;·&nbsp; LOGO ON &nbsp;·&nbsp; SAVED TO DRIVE</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif-display mx-auto mt-7 max-w-[13.5em] text-[clamp(46px,7.4vw,86px)] font-normal leading-[0.95] tracking-[-0.035em] text-[#141414]"
          >
            Deliver the wedding without{' '}
            <span className="italic gold-shimmer">uploading it twice.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.18 }}
            className="mx-auto mt-6 max-w-[700px] text-[15px] leading-[1.75] text-[#8a847c] sm:text-[15.5px]"
          >
            One upload &nbsp;|&nbsp; Logo on every photo &nbsp;|&nbsp; Google Drive backup &nbsp;|&nbsp; Face recognition &nbsp;|&nbsp; Full album with a PIN &nbsp;|&nbsp; WhatsApp
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.26 }}
            className="mt-8 flex flex-wrap justify-center gap-3"
          >
            <Link
              to="/register"
              className="inline-flex h-[50px] min-w-[158px] items-center justify-center rounded-full bg-[#1b1b1b] px-6 text-[15px] font-semibold text-white shadow-[0_12px_28px_rgba(27,27,27,0.18)] transition hover:-translate-y-0.5 hover:bg-[#2e2e2e]"
            >
              Signup
            </Link>
            <Link
              to="/login"
              className="inline-flex h-[50px] min-w-[158px] items-center justify-center rounded-full border border-[#e6e1db] bg-white px-6 text-[15px] font-semibold text-[#1b1b1b] transition hover:-translate-y-0.5 hover:border-[#cfc7be]"
            >
              Studio login
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
            className="mt-5 text-[14px] text-[#8a847c]"
          >
            <span className="tracking-[0.08em] text-[#1b1b1b]">★★★★★</span> &nbsp; First wedding is free &nbsp;·&nbsp; From ₹399 a month
          </motion.div>

          {/* Animated Client Photos Entering Showcase */}
          <HeroClientShowcase />

          {/* Interactive App Panel Preview (app.wedface.in) */}
          <AppStagePreview weddings={weddings} />
        </section>

        {/* Infinite Animated Client Gallery Marquee */}
        <ClientGalleryMarquee />

        {/* ONE PLACE */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-24 sm:mt-28"
        >
          <div className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#8a847c]">
            ONE PLACE
          </div>
          <h2 className="font-serif-display mx-auto mt-3 max-w-[16em] text-center text-[clamp(36px,5vw,56px)] font-normal leading-[1.02] tracking-[-0.03em] text-[#141414]">
            The gallery, the logo and the backup.
          </h2>
          <div className="mt-10 grid gap-8 rounded-[22px] border border-[#efeae6] bg-white p-7 shadow-[0_20px_50px_rgba(40,24,16,0.04)] md:grid-cols-2 md:p-10">
            <div>
              <h3 className="font-serif-display text-[32px] font-normal leading-tight text-[#141414]">
                Stop keeping two copies.
              </h3>
              <p className="mt-3 text-[15.5px] leading-[1.7] text-[#6f6a64]">
                Studios upload once into WedFace. The logo is written on the photo, and that same file is saved in Google Drive.
              </p>
            </div>
            <ul className="space-y-3.5 text-[15px] text-[#3a3a3a]">
              {[
                'Guests take one selfie and see only their photos.',
                'The couple opens the full album with a PIN.',
                'No cap on face scans.',
                'New photos notify guests, with your studio name.',
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#fff8f0] text-[#9f7942] border border-[#ecdcc4]">
                    <Check className="h-3 w-3" />
                  </span>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.section>

        {/* HOW IT WORKS */}
        <motion.section
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-24 sm:mt-28"
        >
          <div className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#8a847c]">
            HOW IT WORKS
          </div>
          <h2 className="font-serif-display mt-3 text-center text-[clamp(36px,5vw,56px)] font-normal leading-[1.02] tracking-[-0.03em] text-[#141414]">
            From the card to the guest.
          </h2>
          <div className="mt-10 divide-y divide-[#efeae6] overflow-hidden rounded-[22px] border border-[#efeae6] bg-white">
            {[
              {
                num: '01',
                title: 'Upload the wedding',
                desc: 'One drop. Logo is applied. Google Drive keeps the backup. You do not upload again.',
              },
              {
                num: '02',
                title: 'Share the link',
                desc: 'Guests find themselves with a selfie. The client watches the whole album with a PIN.',
              },
              {
                num: '03',
                title: 'They are told',
                desc: 'When more photos arrive, email or WhatsApp goes out in your studio’s name.',
              },
            ].map((step) => (
              <motion.article
                key={step.num}
                whileHover={{ backgroundColor: '#faf8f6' }}
                className="grid items-start gap-4 p-6 transition sm:grid-cols-[88px_1fr] sm:p-8"
              >
                <em className="font-serif-display text-[36px] leading-none text-[#c8a26a] not-italic">
                  {step.num}
                </em>
                <div>
                  <h3 className="text-[18px] font-semibold text-[#1a1a1a]">{step.title}</h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-[#6f6a64]">{step.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </motion.section>

        {/* GUESTS CODE & QR */}
        <motion.section
          id="guest"
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.7 }}
          className="mt-24 text-center sm:mt-28"
        >
          <div className="text-[11px] font-semibold tracking-[0.2em] text-[#8a847c]">GUESTS</div>
          <h2 className="font-serif-display mt-3 text-[clamp(36px,5vw,56px)] font-normal leading-[1.02] tracking-[-0.03em] text-[#141414]">
            Have a wedding code?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-[15px] text-[#7a746c]">
            From the WhatsApp message, or the card at the venue.
          </p>

          <div className="mx-auto mt-8 max-w-[440px] rounded-[24px] border border-[#efeae6] bg-white p-6 shadow-[0_24px_60px_rgba(40,24,16,0.06)]">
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
              className="h-12 w-full rounded-full border border-[#e6e1db] bg-[#faf8f6] px-5 text-center text-[15px] font-semibold tracking-[0.12em] text-[#141414] outline-none placeholder:text-[#b7b0a8] focus:border-[#1b1b1b] focus:bg-white"
            />

            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleFindPhotos}
                className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-[#1b1b1b] px-5 text-[14.5px] font-semibold text-white transition hover:bg-[#2f2f2f] cursor-pointer"
              >
                Find my photos
              </button>
              <button
                type="button"
                onClick={() => setQrOpen(true)}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-[#e6e1db] bg-white px-5 text-[14.5px] font-semibold text-[#1b1b1b] transition hover:bg-[#faf8f6] cursor-pointer"
              >
                <QrCode className="h-4 w-4" />
                Scan QR
              </button>
            </div>

            {codeError && (
              <p className="mt-3 text-[13px] font-medium text-[#b4392e]">{codeError}</p>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-1.5">
              {['ANVI-9SJV', 'MEHR-4KLP', 'RIYA-8BDY'].map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => navigate(`/w/${sample}`)}
                  className="rounded-full bg-[#f6f2ed] px-2.5 py-1 text-[11px] font-medium text-[#6f6a64] transition hover:bg-[#ebe4dc] hover:text-[#1b1b1b] cursor-pointer"
                >
                  Try {sample}
                </button>
              ))}
            </div>

            <p className="mt-4 text-[13.5px] text-[#8a847c]">
              Been here before?{' '}
              <Link to="/guest-login" className="font-semibold text-[#1b1b1b] underline underline-offset-4">
                Sign in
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
          className="mt-24 sm:mt-28"
        >
          <div className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#8a847c]">
            PRICING
          </div>
          <h2 className="font-serif-display mt-3 text-center text-[clamp(36px,5vw,56px)] font-normal leading-[1.02] tracking-[-0.03em] text-[#141414]">
            Start with one wedding.
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-[15px] text-[#7a746c]">
            The first wedding is free. Stay only if the studio keeps using it.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PLANS.map((plan) => (
              <motion.article
                key={plan.id}
                whileHover={{ y: -6 }}
                transition={{ type: 'spring', stiffness: 320, damping: 24 }}
                className={`relative flex flex-col justify-between rounded-[20px] border p-6 shadow-[0_14px_34px_rgba(40,24,16,0.04)] ${
                  plan.highlight
                    ? 'border-[#1b1b1b] bg-[#fff8f0]'
                    : 'border-[#efeae6] bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-[15px] font-semibold text-[#1a1a1a]">{plan.name}</h3>
                    {plan.badge && (
                      <span className="rounded-full bg-[#1b1b1b] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <div className="font-serif-display mt-3 text-[42px] leading-none text-[#141414]">
                    {plan.price}
                  </div>
                  <p className="mt-1 text-[13px] text-[#6f6a64]">
                    {plan.subtitle} · {plan.period}
                  </p>
                  <ul className="mt-5 space-y-2 text-[12.5px] text-[#5e5954]">
                    {plan.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex items-start gap-2">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#2e9e6b]" />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/register"
                  className="mt-6 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1b1b1b] transition hover:gap-2.5"
                >
                  Get started <ArrowRight className="h-3.5 w-3.5" />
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
          className="mt-24 sm:mt-28"
        >
          <div className="text-center text-[11px] font-semibold tracking-[0.2em] text-[#8a847c]">
            COMPARE
          </div>
          <h2 className="font-serif-display mt-3 text-center text-[clamp(36px,5vw,56px)] font-normal leading-[1.02] tracking-[-0.03em] text-[#141414]">
            WedFace vs the rest
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-center text-[15px] text-[#7a746c]">
            Upload once. Logo goes on automatically. Guests find their photos with one selfie.
          </p>

          <div className="mt-8 overflow-x-auto rounded-[18px] border border-[#efeae6] bg-white shadow-[0_18px_48px_rgba(40,24,16,0.04)]">
            <table className="w-full min-w-[680px] border-collapse">
              <thead>
                <tr>
                  <th className="border-b border-[#f3efeb] bg-[#faf8f6] px-4 py-4 text-left text-[13.5px] font-semibold text-[#3a3a3a]">
                    Feature
                  </th>
                  <th className="border-b border-[#1b1b1b] bg-[#1b1b1b] px-4 py-4 text-center text-[13.5px] font-semibold text-white">
                    WedFace
                  </th>
                  <th className="border-b border-[#f3efeb] bg-[#faf8f6] px-4 py-4 text-center text-[13.5px] font-semibold text-[#3a3a3a]">
                    Samaro
                  </th>
                  <th className="border-b border-[#f3efeb] bg-[#faf8f6] px-4 py-4 text-center text-[13.5px] font-semibold text-[#3a3a3a]">
                    Kwikpic
                  </th>
                  <th className="border-b border-[#f3efeb] bg-[#faf8f6] px-4 py-4 text-center text-[13.5px] font-semibold text-[#3a3a3a]">
                    FotoOwl
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.feature} className="border-b border-[#f3efeb] last:border-b-0">
                    <td className="px-4 py-3.5 text-left text-[14px] font-semibold text-[#1a1a1a]">
                      {row.feature}
                    </td>
                    <td className="bg-[#fff8f0] px-4 py-3.5 text-center text-[13.5px]">
                      <span
                        className={
                          row.wedface.tone === 'strong'
                            ? 'font-semibold text-[#141414]'
                            : 'font-semibold text-[#2e9e6b]'
                        }
                      >
                        {row.wedface.text}
                      </span>
                    </td>
                    {[row.samaro, row.kwikpic, row.fotoowl].map((cell, idx) => (
                      <td
                        key={idx}
                        className={`px-4 py-3.5 text-center text-[13.5px] ${
                          cell.tone === 'yes'
                            ? 'font-semibold text-[#2e9e6b]'
                            : cell.tone === 'no'
                            ? 'text-[#c0392b]'
                            : cell.tone === 'maybe'
                            ? 'text-[#b8860b]'
                            : 'text-[#5e5954]'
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
          <p className="mt-3.5 text-center text-[12.5px] text-[#8a847c]">
            Prices as listed on each site in Nov 2026. WedFace: ₹399/mo (mail) · ₹599/mo (mail + WhatsApp).
          </p>
        </motion.section>

        {/* CLOSING CTA */}
        <motion.section
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7 }}
          className="mt-24 rounded-[28px] border border-[#efeae6] bg-white px-6 py-16 text-center shadow-[0_26px_64px_rgba(40,24,16,0.05)] sm:mt-28"
        >
          <h2 className="font-serif-display text-[clamp(38px,5.4vw,60px)] font-normal leading-[1] tracking-[-0.03em] text-[#141414]">
            Your first wedding is on us.
          </h2>
          <p className="mt-3 text-[15.5px] text-[#7a746c]">
            No second upload. No separate backup. Cancel whenever you want.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/register"
              className="inline-flex h-[50px] min-w-[164px] items-center justify-center rounded-full bg-[#1b1b1b] px-7 text-[15px] font-semibold text-white transition hover:bg-[#2f2f2f]"
            >
              Signup
            </Link>
            <Link
              to="/login"
              className="inline-flex h-[50px] min-w-[164px] items-center justify-center rounded-full border border-[#e6e1db] bg-white px-7 text-[15px] font-semibold text-[#1b1b1b] transition hover:bg-[#faf8f6]"
            >
              Studio login
            </Link>
          </div>
        </motion.section>
      </main>

      <footer className="border-t border-[#efeae6] px-6 py-8 text-center text-[13px] text-[#8a847c]">
        © 2026 WedFace — every guest gets their photos, from one selfie.
      </footer>

      <QrScannerModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}
