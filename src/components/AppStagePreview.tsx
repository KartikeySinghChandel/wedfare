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

type Tab = 'weddings' | 'drive' | 'logo' | 'plans';

export default function AppStagePreview({ weddings }: { weddings: WeddingRecord[] }) {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('weddings');
  const [search, setSearch] = useState('');
  const [wmPos, setWmPos] = useState(INITIAL_WATERMARK.position);
  const [wmOpacity, setWmOpacity] = useState(0.8);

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
      className="mx-auto mt-16 overflow-hidden rounded-[20px] border border-[#efeae6] bg-white text-left shadow-[0_40px_90px_rgba(40,24,16,0.09)]"
    >
      {/* Browser Chrome */}
      <div className="flex h-11 items-center gap-1.5 border-b border-[#f1ece8] bg-[#faf8f6] px-3.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#e3dcd6]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#e3dcd6]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#e3dcd6]" />
        <span className="ml-3 rounded-full border border-[#eee] bg-white px-3.5 py-1 text-[12px] text-[#8a847c]">
          app.wedface.in
        </span>
        <span className="ml-auto hidden items-center gap-1.5 text-[11px] font-medium text-emerald-700 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Live Interactive Preview
        </span>
      </div>

      {/* App Shell */}
      <div className="grid min-h-[360px] md:grid-cols-[216px_1fr]">
        {/* Sidebar */}
        <aside className="flex flex-row gap-1 overflow-x-auto border-b border-[#f4f0ec] px-4 py-3 md:flex-col md:border-b-0 md:border-r md:px-4 md:py-5">
          <div className="font-serif-display mr-4 hidden text-[27px] italic tracking-[-0.02em] text-[#161616] md:mb-5 md:block">
            WedFace
          </div>
          {[
            { id: 'weddings' as Tab, label: 'Weddings' },
            { id: 'drive' as Tab, label: 'Google Drive' },
            { id: 'logo' as Tab, label: 'Logo' },
            { id: 'plans' as Tab, label: 'Plans' },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-[13.5px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#171717] text-white shadow-sm'
                    : 'text-[#5e5954] hover:bg-[#f6f3ef] hover:text-[#171717]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Content Area */}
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
                    <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#b0aaa4]" />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search weddings"
                      className="h-9 w-full rounded-full border border-[#eee] bg-[#fafafa] pl-9 pr-4 text-[13px] text-[#1a1a1a] outline-none placeholder:text-[#b0aaa4] focus:border-[#d5ccc2]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#171717] px-4 text-[13px] font-semibold text-white transition hover:bg-[#2c2c2c] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New wedding
                  </button>
                </div>

                <div className="mt-5 divide-y divide-[#f3efeb]">
                  {filtered.slice(0, 4).map((w) => (
                    <button
                      key={w.id}
                      type="button"
                      onClick={() => navigate(`/w/${w.code}`)}
                      className="group grid w-full grid-cols-[1fr_auto] items-center gap-3 py-3.5 text-left transition hover:bg-[#faf8f6] sm:grid-cols-[1fr_auto_auto] sm:px-2 sm:rounded-xl cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <img
                          src={w.coverImage}
                          alt={w.couple}
                          className="h-10 w-10 rounded-xl object-cover shadow-sm"
                        />
                        <div>
                          <strong className="block text-[14.5px] font-semibold text-[#1a1a1a] group-hover:underline">
                            {w.couple}
                          </strong>
                          <small className="text-[12.5px] text-[#8a847c]">
                            {w.city} · {w.photoCount} photos
                          </small>
                        </div>
                      </div>
                      <span className="rounded-full bg-[#f5f1ec] px-3 py-1 text-[12px] font-medium text-[#5e5954]">
                        {w.statusTag}
                      </span>
                      <small className="hidden text-[12.5px] text-[#8a847c] sm:block">
                        {w.backupLabel}
                      </small>
                    </button>
                  ))}
                  {filtered.length === 0 && (
                    <p className="py-10 text-center text-sm text-[#8a847c]">
                      No weddings match “{search}”.
                    </p>
                  )}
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
                <div className="flex items-center justify-between rounded-2xl border border-[#efeae6] bg-[#faf8f6] p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white shadow-sm">
                      <HardDrive className="h-5 w-5 text-[#1b1b1b]" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#1a1a1a]">Google Drive Connected</p>
                      <p className="text-xs text-[#8a847c]">studio@aaravfilms.in · Auto-backup ON</p>
                    </div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Synced
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {weddings.slice(0, 2).map((w) => (
                    <div key={w.id} className="rounded-xl border border-[#efeae6] p-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#1a1a1a]">{w.couple}</span>
                        <CloudUpload className="h-4 w-4 text-[#a88248]" />
                      </div>
                      <p className="mt-1 truncate text-xs text-[#8a847c]">{w.driveFolder}</p>
                      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#f0ebe6]">
                        <div className="h-full w-full rounded-full bg-[#1b1b1b]" />
                      </div>
                      <p className="mt-1.5 text-[11px] text-[#6f6a64]">
                        {w.photoCount}/{w.photoCount} watermarked files backed up
                      </p>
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
                <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-[#efeae6] bg-[#141414]">
                  <img
                    src="/images/wedding-landscape-1.png"
                    alt="Watermark preview"
                    className="h-full w-full object-cover"
                  />
                  <div
                    style={{ opacity: wmOpacity }}
                    className={`pointer-events-none absolute flex flex-col text-white drop-shadow-md transition-all duration-300 ${positionToClasses(
                      wmPos
                    )}`}
                  >
                    <span className="text-[11px] font-semibold tracking-[0.26em]">AARAV FILMS</span>
                    <span className="font-serif-display text-sm italic">Wedding Stories</span>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1a1a1a]">
                      <Stamp className="h-3.5 w-3.5 text-[#a88248]" />
                      Position
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {positions.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setWmPos(p)}
                          className={`h-8 rounded-lg border text-[10px] font-medium capitalize transition cursor-pointer ${
                            wmPos === p
                              ? 'border-[#1b1b1b] bg-[#1b1b1b] text-white'
                              : 'border-[#e6e1db] bg-[#faf8f6] text-[#6f6a64] hover:border-[#bfb5ab]'
                          }`}
                        >
                          {p.replace('-', ' ')}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs font-medium text-[#5e5954]">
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
                      className="mt-2 w-full accent-[#1b1b1b]"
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
                        ? 'border-[#1b1b1b] bg-[#fff8f0]'
                        : 'border-[#efeae6] bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#1a1a1a]">{plan.name}</span>
                      {plan.badge && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#1b1b1b] px-2 py-0.5 text-[10px] font-medium text-white">
                          <Sparkles className="h-2.5 w-2.5" /> {plan.badge}
                        </span>
                      )}
                    </div>
                    <p className="font-serif-display mt-1 text-3xl text-[#141414]">
                      {plan.price}
                      <span className="ml-1 font-sans text-xs text-[#8a847c]">{plan.period}</span>
                    </p>
                    <p className="text-xs text-[#6f6a64]">{plan.subtitle}</p>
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
