import { motion } from 'framer-motion';
import { ScanFace, ShieldCheck, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { CLIENT_SHOWCASE_PHOTOS } from '../data/weddings';

const HERO_CARDS = [
  {
    ...CLIENT_SHOWCASE_PHOTOS[0],
    className: 'rotate-[-6deg] translate-y-4 z-10',
    delay: 0.15,
  },
  {
    ...CLIENT_SHOWCASE_PHOTOS[1],
    className: 'rotate-[3deg] -translate-y-4 z-20',
    delay: 0.28,
  },
  {
    ...CLIENT_SHOWCASE_PHOTOS[2],
    className: 'rotate-[-2deg] translate-y-2 z-30',
    delay: 0.4,
  },
  {
    ...CLIENT_SHOWCASE_PHOTOS[3],
    className: 'rotate-[5deg] translate-y-6 z-10',
    delay: 0.52,
  },
];

export default function HeroClientShowcase() {
  const navigate = useNavigate();

  return (
    <div className="relative mt-12 sm:mt-16">
      {/* Subtle Ambient Halo */}
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 h-[280px] w-[80%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-[#f3d6d6]/50 via-[#f5e6d2]/55 to-[#e2d6f2]/45 blur-3xl"
      />

      {/* Animated Entering Client Portrait Deck */}
      <div className="relative mx-auto grid max-w-[960px] grid-cols-2 gap-4 px-2 sm:flex sm:items-center sm:justify-center sm:gap-0 sm:-space-x-5">
        {HERO_CARDS.map((item, idx) => (
          <motion.button
            key={item.id}
            type="button"
            onClick={() => navigate(`/w/${item.code}`)}
            initial={{
              opacity: 0,
              y: 64,
              scale: 0.88,
              rotate: idx % 2 === 0 ? -12 : 12,
            }}
            animate={{
              opacity: 1,
              y: idx === 1 ? -14 : idx === 2 ? 2 : idx === 3 ? 18 : 10,
              scale: idx === 1 || idx === 2 ? 1.03 : 0.96,
              rotate: idx === 0 ? -6 : idx === 1 ? 2.5 : idx === 2 ? -2.5 : 6,
            }}
            whileHover={{
              y: -18,
              scale: 1.08,
              rotate: 0,
              zIndex: 50,
              transition: { type: 'spring', stiffness: 320, damping: 22 },
            }}
            transition={{
              duration: 0.9,
              delay: item.delay,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="group relative aspect-[3/4] w-full overflow-hidden rounded-[22px] border-[5px] border-white bg-white text-left shadow-[0_26px_60px_rgba(32,18,10,0.14)] sm:w-[225px] sm:shrink-0 cursor-pointer"
          >
            <img
              src={item.src}
              alt={`${item.couple} wedding in ${item.city}`}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent opacity-90 transition group-hover:opacity-100" />

            {/* Live AI Match Pill on card 2 */}
            {idx === 1 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.95, duration: 0.45 }}
                className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-2.5 py-1 text-[10px] font-semibold tracking-wide text-[#1b1b1b] shadow-sm backdrop-blur-md"
              >
                <ScanFace className="h-3 w-3 text-[#a88248]" />
                <span>Selfie matched</span>
              </motion.div>
            )}

            {/* Watermark chip on card 3 */}
            {idx === 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.05, duration: 0.45 }}
                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#1b1b1b]/80 px-2.5 py-1 text-[10px] font-medium text-white backdrop-blur-md"
              >
                <ShieldCheck className="h-3 w-3 text-[#e8c896]" />
                <span>Logo on</span>
              </motion.div>
            )}

            <div className="absolute bottom-3 left-3 right-3 text-white">
              <p className="font-serif-display text-[22px] leading-none tracking-[-0.02em]">
                {item.couple}
              </p>
              <div className="mt-1 flex items-center justify-between text-[11px] text-white/80">
                <span>{item.city}</span>
                <span className="rounded-full bg-white/15 px-2 py-0.5 font-medium backdrop-blur-sm">
                  {item.code}
                </span>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Floating Creative Badges */}
      <motion.div
        initial={{ opacity: 0, x: -24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.0, duration: 0.7 }}
        className="animate-float-slow pointer-events-none absolute -left-2 top-8 hidden items-center gap-2 rounded-full border border-[#efeae6] bg-white/92 px-3.5 py-2 text-xs font-medium text-[#1b1b1b] shadow-[0_14px_34px_rgba(32,18,10,0.08)] backdrop-blur-md lg:flex"
      >
        <Sparkles className="h-3.5 w-3.5 text-[#a88248]" />
        <span>184 photos watermarked & saved</span>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 1.15, duration: 0.7 }}
        className="animate-float-slow pointer-events-none absolute -right-2 bottom-10 hidden items-center gap-2 rounded-full border border-[#efeae6] bg-white/92 px-3.5 py-2 text-xs font-medium text-[#1b1b1b] shadow-[0_14px_34px_rgba(32,18,10,0.08)] backdrop-blur-md lg:flex"
        style={{ animationDelay: '1.8s' }}
      >
        <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
        <span>Google Drive synced</span>
      </motion.div>
    </div>
  );
}

export function ClientGalleryMarquee() {
  const navigate = useNavigate();
  const doubled = [...CLIENT_SHOWCASE_PHOTOS, ...CLIENT_SHOWCASE_PHOTOS];

  return (
    <div className="mt-16 overflow-hidden py-3">
      <div className="mb-5 text-center">
        <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8a847c]">
          Real Client Stories · Live Preview
        </span>
      </div>
      <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
        <div className="animate-marquee gap-5 px-2">
          {doubled.map((item, i) => (
            <button
              key={`${item.id}-${i}`}
              type="button"
              onClick={() => navigate(`/w/${item.code}`)}
              className="group relative h-[220px] w-[176px] shrink-0 overflow-hidden rounded-2xl border border-[#efeae6] bg-white text-left shadow-[0_14px_32px_rgba(32,18,10,0.06)] transition hover:-translate-y-1.5 hover:shadow-[0_24px_48px_rgba(32,18,10,0.12)] sm:h-[260px] sm:w-[210px] cursor-pointer"
            >
              <img
                src={item.src}
                alt={item.couple}
                className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="text-[10px] uppercase tracking-[0.16em] text-white/75">{item.tag}</p>
                <p className="font-serif-display mt-0.5 text-xl leading-tight">{item.couple}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
