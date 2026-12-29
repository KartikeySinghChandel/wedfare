import { motion } from 'framer-motion';
import { ScanFace, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CLIENT_SHOWCASE_PHOTOS } from '../data/weddings';

const HERO_CARDS = [
  { ...CLIENT_SHOWCASE_PHOTOS[0], delay: 0.14 },
  { ...CLIENT_SHOWCASE_PHOTOS[1], delay: 0.26 },
  { ...CLIENT_SHOWCASE_PHOTOS[2], delay: 0.38 },
  { ...CLIENT_SHOWCASE_PHOTOS[3], delay: 0.5 },
];

export default function HeroClientShowcase() {
  const navigate = useNavigate();

  return (
    <div className="relative mt-14 sm:mt-18">
      {/* Radiant Champagne Spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[320px] w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#d4af72]/15 via-[#f5e6c8]/20 to-[#9d85c4]/12 blur-[90px]"
      />

      {/* Entering Editorial Portrait Deck */}
      <div className="relative mx-auto grid max-w-[980px] grid-cols-2 gap-4 px-2 sm:flex sm:items-center sm:justify-center sm:gap-0 sm:-space-x-6">
        {HERO_CARDS.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => navigate(`/w/${item.code}`)}
            initial={{
              opacity: 0,
              y: 72,
              scale: 0.88,
              rotate: idx % 2 === 0 ? -10 : 10,
            }}
            animate={{
              opacity: 1,
              y: idx === 1 ? -16 : idx === 2 ? 0 : idx === 3 ? 18 : 12,
              scale: idx === 1 || idx === 2 ? 1.04 : 0.95,
              rotate: idx === 0 ? -6 : idx === 1 ? 2.5 : idx === 2 ? -2.5 : 6,
            }}
            whileHover={{
              y: -22,
              scale: 1.09,
              rotate: 0,
              zIndex: 50,
              transition: { type: 'spring', stiffness: 300, damping: 22 },
            }}
            transition={{
              duration: 0.95,
              delay: item.delay,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="group relative aspect-[3/4] w-full overflow-hidden rounded-[22px] border border-[#d4af72]/35 bg-[#131318] text-left shadow-[0_30px_70px_rgba(0,0,0,0.65)] ring-1 ring-white/10 sm:w-[235px] sm:shrink-0 cursor-pointer"
          >
            <img
              src={item.src}
              alt={`${item.couple} wedding in ${item.city}`}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e]/90 via-[#0b0b0e]/15 to-transparent" />

            {idx === 1 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.95, duration: 0.45 }}
                className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-[#d4af72]/45 bg-[#0b0b0e]/80 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#edd4a6] backdrop-blur-md"
              >
                <ScanFace className="h-3 w-3 text-[#d4af72]" />
                <span>Selfie matched</span>
              </motion.div>
            )}

            {idx === 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.05, duration: 0.45 }}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/15 bg-[#0b0b0e]/75 px-2.5 py-1 text-[10px] font-medium text-[#f5f1eb] backdrop-blur-md"
              >
                <ShieldCheck className="h-3 w-3 text-[#d4af72]" />
                <span>Watermarked</span>
              </motion.div>
            )}

            <div className="absolute bottom-3.5 left-3.5 right-3.5">
              <p className="font-serif-display text-[24px] italic leading-none text-[#f5f1eb]">
                {item.couple}
              </p>
              <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#c7c0b5]">
                <span>{item.city}</span>
                <span className="rounded-full border border-[#d4af72]/35 bg-[#d4af72]/15 px-2 py-0.5 text-[10px] font-semibold text-[#edd4a6]">
                  {item.code}
                </span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Floating Glass Pills */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.0, duration: 0.7 }}
        className="animate-float-slow pointer-events-none absolute -left-3 top-10 hidden items-center gap-2 rounded-full border border-[#d4af72]/30 bg-[#141419]/88 px-4 py-2 text-xs font-medium text-[#f5f1eb] shadow-[0_18px_40px_rgba(0,0,0,0.5)] backdrop-blur-md lg:flex"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#d4af72]" />
        <span>184 portraits delivered in 4K</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.15, duration: 0.7 }}
        className="animate-float-slow pointer-events-none absolute -right-3 bottom-12 hidden items-center gap-2 rounded-full border border-emerald-500/25 bg-[#141419]/88 px-4 py-2 text-xs font-medium text-[#f5f1eb] shadow-[0_18px_40px_rgba(0,0,0,0.5)] backdrop-blur-md lg:flex"
        style={{ animationDelay: '1.8s' }}
      >
        <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        <span>Google Drive Vault synced</span>
      </motion.div>
    </div>
  );
}

export function ClientGalleryMarquee() {
  const navigate = useNavigate();
  const doubled = [...CLIENT_SHOWCASE_PHOTOS, ...CLIENT_SHOWCASE_PHOTOS];

  return (
    <div className="mt-20 overflow-hidden py-3">
      <div className="mb-6 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#d4af72]">
          Curated Client Stories
        </span>
      </div>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="animate-marquee gap-5 px-2">
          {doubled.map((item, i) => (
            <button
              key={`${item.id}-${i}`}
              type="button"
              onClick={() => navigate(`/w/${item.code}`)}
              className="group relative h-[230px] w-[184px] shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-[#131318] text-left shadow-[0_18px_40px_rgba(0,0,0,0.45)] transition hover:-translate-y-1.5 hover:border-[#d4af72]/45 sm:h-[270px] sm:w-[216px] cursor-pointer"
            >
              <img
                src={item.src}
                alt={item.couple}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b0e]/90 via-transparent to-transparent" />
              <div className="absolute bottom-3.5 left-3.5 right-3.5 text-[#f5f1eb]">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#d4af72]">{item.tag}</p>
                <p className="font-serif-display mt-0.5 text-2xl italic leading-tight">
                  {item.couple}
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
