import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  CloudUpload,
  HardDrive,
  Plus,
  Search,
  Sparkles,
  Stamp,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  INITIAL_WATERMARK,
  PLANS,
  positionToClasses,
  type WeddingRecord,
} from '../data/weddings';
import AureliaLogo from './AureliaLogo';

type Tab = 'weddings' | 'drive' | 'logo' | 'plans';

export default function AppStagePreview({ weddings }: { weddings: WeddingRecord[] }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('weddings');
  const [search, setSearch] = useState('');
  const [wmPos, setWmPos] = useState(INITIAL_WATERMARK.position);
  const [wmOpacity, setWmOpacity] = useState(0.82);

  const filtered = weddings.filter(
    (w) =>
      w.couple.toLowerCase().includes(search.toLowerCase()) ||
      w.city.toLowerCase().includes(search.toLowerCase())
  );

  const positions = [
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

  return (
    <motion.div
      id="product"
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
      className="luxury-gold-border mx-auto mt-20 overflow-hidden rounded-[22px] bg-[#131318] text-left"
    >
      {/* Obsidian Browser Chrome */}
      <div className="flex h-11 items-center gap-1.5 border-b border-white/[0.07] bg-[#0e0e12] px-4">
        <span className="h-2.5 w-2.5 rounded-full bg-[#3a3530]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3a3530]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#3a3530]" />
        <span className="ml-3 rounded-full border border-white/10 bg-[#18181f] px-3.5 py-0.5 text-[11.5px] text-[#a59e94]">
          app.aurelia.studio
        </span>
        <span className="ml-auto hidden items-center gap-1.5 text-[11px] font-medium text-[#edd4a6] sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d4af72] shadow-[0_0_8px_#d4af72]" />
          Interactive Atelier Preview
        </span>
      </div>

      {/* App Shell */}
      <div className="grid min-h-[370px] md:grid-cols-[224px_1fr]">
        <aside className="flex flex-row gap-1 overflow-x-auto border-b border-white/[0.07] bg-[#101015] px-4 py-3 md:flex-col md:border-b-0 md:border-r md:px-4 md:py-5">
          <div className="mr-4 hidden md:mb-6 md:block">
            <AureliaLogo size="sm" />
          </div>
          {[
            { id: 'weddings' as Tab, label: 'Clients & Albums' },
            { id: 'drive' as Tab, label: 'Drive Vault' },
            { id: 'logo' as Tab, label: 'Watermark Studio' },
            { id: 'plans' as Tab, label: 'Memberships' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap rounded-xl px-3.5 py-2.5 text-left text-[13px] font-semibold transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] shadow-md'
                    : 'text-[#a59e94] hover:bg-white/[0.05] hover:text-[#f5f1eb]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </aside>

        <div className="p-5 sm:p-6">
          <AnimatePresence mode="wait">
            {tab === 'weddings' && (
              <motion.div
                key="weddings"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#716b62]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search client albums…"
                      className="h-9 w-full rounded-full border border-white/10 bg-[#0b0b0e] pl-9 pr-4 text-[13px] text-[#f5f1eb] outline-none placeholder:text-[#716b62] focus:border-[#d4af72]/60"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#d4af72] px-4 text-[12.5px] font-semibold text-[#0b0b0e] transition hover:bg-[#edd4a6] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Client
                  </button>
                </div>

                <div className="mt-5 divide-y divide-white/[0.06]">
                  {filtered.slice(0, 4).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => navigate(`/w/${w.code}`)}
                      className="group grid w-full grid-cols-[1fr_auto] items-center gap-3 py-3.5 text-left transition hover:bg-white/[0.03] sm:grid-cols-[1fr_auto_auto] sm:rounded-xl sm:px-2.5 cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={w.coverImage}
                          alt={w.couple}
                          className="h-11 w-11 rounded-xl border border-white/10 object-cover"
                        />
                        <div>
                          <strong className="block text-[14.5px] font-semibold text-[#f5f1eb] group-hover:text-[#edd4a6]">
                            {w.couple}
                          </strong>
                          <small className="text-[12px] text-[#a59e94]">
                            {w.city} · {w.photoCount} photos
                          </small>
                        </div>
                      </div>
                      <span className="rounded-full border border-[#d4af72]/30 bg-[#d4af72]/10 px-3 py-1 text-[11.5px] font-semibold text-[#edd4a6]">
                        {w.stage}
                      </span>
                      <small className="hidden text-[12px] text-[#a59e94] sm:block">
                        {w.allowDownload ? 'Download ON' : 'View Only'}
                      </small>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}

            {tab === 'drive' && (
              <motion.div
                key="drive"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0e0e12] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#d4af72]/15 text-[#d4af72]">
                      <HardDrive className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#f5f1eb]">Google Drive Vault Active</p>
                      <p className="text-xs text-[#a59e94]">Per-client folders · Download control enabled</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-medium text-emerald-300">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Synced
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {weddings.slice(0, 2).map((w) => (
                    <div key={w.id} className="rounded-xl border border-white/10 bg-[#0e0e12] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#f5f1eb]">{w.couple}</span>
                        <CloudUpload className="h-4 w-4 text-[#d4af72]" />
                      </div>
                      <p className="mt-1 truncate text-xs text-[#a59e94]">{w.driveFolder}</p>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div className="h-full w-full rounded-full bg-gradient-to-r from-[#d4af72] to-[#edd4a6]" />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {tab === 'logo' && (
              <motion.div
                key="logo"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid gap-5 md:grid-cols-[1.2fr_1fr]"
              >
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#d4af72]/25 bg-[#0b0b0e]">
                  <img
                    src="/images/wedding-landscape-1.png"
                    alt="Watermark preview"
                    className="h-full w-full object-cover"
                  />
                  <div
                    style={{ opacity: wmOpacity }}
                    className={`pointer-events-none absolute flex flex-col text-[#edd4a6] drop-shadow-md transition-all duration-300 ${positionToClasses(
                      wmPos
                    )}`}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.26em]">AURELIA ATELIER</span>
                    <span className="font-serif-display text-sm italic">Wedding Stories</span>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#f5f1eb]">
                      <Stamp className="h-3.5 w-3.5 text-[#d4af72]" />
                      Signature Position
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {positions.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setWmPos(p)}
                          className={`h-8 rounded-lg border text-[10px] font-medium capitalize transition cursor-pointer ${
                            wmPos === p
                              ? 'border-[#d4af72] bg-[#d4af72] text-[#0b0b0e]'
                              : 'border-white/10 bg-[#0e0e12] text-[#a59e94] hover:border-white/25'
                          }`}
                        >
                          {p.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#a59e94]">
                      <span>Opacity</span>
                      <span>{Math.round(wmOpacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min={0.2}
                      max={1}
                      step={0.05}
                      value={wmOpacity}
                      onChange={(e) => setWmOpacity(parseFloat(e.target.value))}
                      className="mt-2 w-full accent-[#d4af72]"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {tab === 'plans' && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22 }}
                className="grid gap-3 sm:grid-cols-2"
              >
                {PLANS.map((plan) => (
                  <div
                    key={plan.id}
                    className={`rounded-2xl border p-4 ${
                      plan.highlight
                        ? 'border-[#d4af72]/50 bg-[#d4af72]/10'
                        : 'border-white/10 bg-[#0e0e12]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#f5f1eb]">{plan.name}</span>
                      {plan.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#d4af72] px-2 py-0.5 text-[10px] font-bold text-[#0b0b0e]">
                          <Sparkles className="h-2.5 w-2.5" /> {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="font-serif-display mt-1 text-3xl text-[#f5f1eb]">
                      {plan.price}
                      <span className="ml-1 font-sans text-xs text-[#a59e94]">{plan.period}</span>
                    </p>
                    <p className="text-xs text-[#a59e94]">{plan.subtitle}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
