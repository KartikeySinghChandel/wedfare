import { useRef, useState, type ChangeEvent, type PointerEvent } from 'react';
import { BookOpen, Upload } from 'lucide-react';
import type { InstagramGateSettings, WatermarkSettings } from '../../data/weddings';

function IgIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

interface ToolsPanelProps {
  igGate: InstagramGateSettings;
  watermark: WatermarkSettings;
  onSaveIgGate: (next: InstagramGateSettings) => void;
  onSaveWatermark: (next: WatermarkSettings) => void;
}

export default function ToolsPanel({
  igGate,
  watermark,
  onSaveIgGate,
  onSaveWatermark,
}: ToolsPanelProps) {
  const [igUsername, setIgUsername] = useState(igGate.username);
  const [igEnabled, setIgEnabled] = useState(igGate.enabled);

  const [draftWm, setDraftWm] = useState<WatermarkSettings>(watermark);
  const [draggingBoard, setDraggingBoard] = useState<'white' | 'black' | null>(null);

  const whiteBoardRef = useRef<HTMLDivElement | null>(null);
  const blackBoardRef = useRef<HTMLDivElement | null>(null);

  function updateCoordsFromPointer(
    e: PointerEvent<HTMLDivElement>,
    boardRef: React.RefObject<HTMLDivElement | null>
  ) {
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const xPct = Math.min(92, Math.max(8, ((e.clientX - rect.left) / rect.width) * 100));
    const yPct = Math.min(90, Math.max(10, ((e.clientY - rect.top) / rect.height) * 100));
    setDraftWm((prev) => ({
      ...prev,
      xPct: Math.round(xPct),
      yPct: Math.round(yPct),
    }));
  }

  function handleLogoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraftWm((prev) => ({ ...prev, customLogoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  }

  function renderLogo(isDarkBoard: boolean) {
    const style = {
      left: `${draftWm.xPct}%`,
      top: `${draftWm.yPct}%`,
      opacity: draftWm.opacity,
      transform: `translate(-50%, -50%) scale(${draftWm.scale})`,
    };
    return (
      <div
        style={style}
        className={`pointer-events-none absolute select-none text-center transition-none ${
          isDarkBoard ? 'text-white' : 'text-[#141414]'
        }`}
      >
        {draftWm.customLogoDataUrl ? (
          <img
            src={draftWm.customLogoDataUrl}
            alt="Studio logo"
            className={`max-h-14 max-w-[140px] object-contain ${
              isDarkBoard ? 'brightness-0 invert' : 'brightness-0'
            }`}
          />
        ) : (
          <div className="flex flex-col items-center leading-tight">
            <span className="text-[12px] font-semibold tracking-[0.26em] whitespace-nowrap">
              {draftWm.studioName || 'YOUR STUDIO'}
            </span>
            <span className="font-serif-display text-[15px] italic whitespace-nowrap">
              {draftWm.subtext || 'Wedding Stories'}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-[14px] text-[#7a746c]">
          Logo and Instagram follow. Leads and How to use are in the side menu.
        </p>
      </div>

      {/* Instagram Follow Gate */}
      <section className="rounded-[20px] border border-[#efeae6] bg-white p-6 shadow-[0_12px_32px_rgba(40,24,16,0.03)] sm:p-7">
        <div className="flex items-center gap-2.5">
          <IgIcon className="h-5 w-5 text-[#1b1b1b]" />
          <h2 className="text-[19px] font-semibold text-[#141414]">Instagram follow gate</h2>
        </div>
        <p className="mt-2 text-[14px] leading-relaxed text-[#6f6a64]">
          On karoge to har nayi wedding mein guest ko photos se pehle follow karna padega. Pehle se bani id ho tab bhi.
        </p>

        <div className="mt-5 max-w-md space-y-4">
          <div>
            <label className="mb-1.5 block text-[12.5px] font-medium text-[#7a746c]">
              Instagram username
            </label>
            <input
              value={igUsername}
              onChange={(e) => setIgUsername(e.target.value.replace(/^@/, ''))}
              placeholder="yourstudio"
              className="h-11 w-full rounded-xl border border-[#e6e1db] bg-white px-4 text-[14.5px] outline-none transition focus:border-[#1b1b1b]"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-[14px] text-[#5e5954]">
            <input
              type="checkbox"
              checked={igEnabled}
              onChange={(e) => setIgEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-[#cfc7be] accent-[#1b1b1b]"
            />
            <span>Ask every guest to follow before showing photos</span>
          </label>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                onSaveIgGate({
                  username: igUsername.trim() || 'yourstudio',
                  enabled: igEnabled,
                })
              }
              className="rounded-xl bg-[#141414] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2d2d2d] cursor-pointer"
            >
              Save follow gate
            </button>
            <span
              className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                igGate.enabled
                  ? 'bg-emerald-50 text-emerald-700'
                  : 'bg-[#f4f0ec] text-[#6f6a64]'
              }`}
            >
              {igGate.enabled ? `On (@${igGate.username})` : 'Off'}
            </span>
          </div>
        </div>
      </section>

      {/* Studio Logo Dual Drag Boards */}
      <section className="rounded-[20px] border border-[#efeae6] bg-white p-6 shadow-[0_12px_32px_rgba(40,24,16,0.03)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[19px] font-semibold text-[#141414]">Studio logo</h2>
            <p className="mt-1.5 max-w-2xl text-[14px] leading-relaxed text-[#6f6a64]">
              Logo ko pakad ke jahan chahiye wahan chhod do. Safed logo kale board pe dikhega, kala logo safed board pe. Dono pe jagah ek hi hai.
            </p>
          </div>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border border-[#e6e1db] bg-[#faf8f6] px-4 text-[13px] font-semibold text-[#141414] hover:bg-[#f0ebe6]">
            <Upload className="h-3.5 w-3.5" />
            Upload PNG Logo
            <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
          </label>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {/* White Board */}
          <div>
            <div className="mb-2 flex items-center justify-between text-[13px] font-medium text-[#5e5954]">
              <span>White</span>
              <span className="text-[11.5px] text-[#8a847c]">
                X: {draftWm.xPct}% · Y: {draftWm.yPct}%
              </span>
            </div>
            <div
              ref={whiteBoardRef}
              onPointerDown={(e) => {
                setDraggingBoard('white');
                e.currentTarget.setPointerCapture(e.pointerId);
                updateCoordsFromPointer(e, whiteBoardRef);
              }}
              onPointerMove={(e) => {
                if (draggingBoard === 'white') updateCoordsFromPointer(e, whiteBoardRef);
              }}
              onPointerUp={() => setDraggingBoard(null)}
              className="relative aspect-[4/3] w-full cursor-grab overflow-hidden rounded-[22px] border border-[#e6e1db] bg-white shadow-inner active:cursor-grabbing touch-none"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#e8e2db_1px,transparent_1px)] [background-size:18px_18px] opacity-55" />
              {renderLogo(false)}
            </div>
          </div>

          {/* Black Board */}
          <div>
            <div className="mb-2 flex items-center justify-between text-[13px] font-medium text-[#5e5954]">
              <span>Black</span>
              <span className="text-[11.5px] text-[#8a847c]">Mirrored position</span>
            </div>
            <div
              ref={blackBoardRef}
              onPointerDown={(e) => {
                setDraggingBoard('black');
                e.currentTarget.setPointerCapture(e.pointerId);
                updateCoordsFromPointer(e, blackBoardRef);
              }}
              onPointerMove={(e) => {
                if (draggingBoard === 'black') updateCoordsFromPointer(e, blackBoardRef);
              }}
              onPointerUp={() => setDraggingBoard(null)}
              className="relative aspect-[4/3] w-full cursor-grab overflow-hidden rounded-[22px] border border-[#141414] bg-[#0a0a0b] shadow-inner active:cursor-grabbing touch-none"
            >
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(#26262a_1px,transparent_1px)] [background-size:18px_18px] opacity-60" />
              {renderLogo(true)}
            </div>
          </div>
        </div>

        {/* Fine controls */}
        <div className="mt-6 grid gap-4 md:grid-cols-4">
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5e5954]">
              Studio Text
            </label>
            <input
              value={draftWm.studioName}
              onChange={(e) => setDraftWm({ ...draftWm, studioName: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3 text-[13.5px] outline-none focus:border-[#1b1b1b]"
            />
          </div>
          <div>
            <label className="mb-1 block text-[12px] font-semibold text-[#5e5954]">
              Tagline
            </label>
            <input
              value={draftWm.subtext}
              onChange={(e) => setDraftWm({ ...draftWm, subtext: e.target.value })}
              className="h-10 w-full rounded-xl border border-[#e6e1db] bg-[#faf8f6] px-3 text-[13.5px] outline-none focus:border-[#1b1b1b]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[12px] font-semibold text-[#5e5954]">
              <span>Opacity</span>
              <span>{Math.round(draftWm.opacity * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.2}
              max={1}
              step={0.05}
              value={draftWm.opacity}
              onChange={(e) => setDraftWm({ ...draftWm, opacity: parseFloat(e.target.value) })}
              className="mt-3 w-full accent-[#1b1b1b]"
            />
          </div>
          <div>
            <div className="flex justify-between text-[12px] font-semibold text-[#5e5954]">
              <span>Scale</span>
              <span>{Math.round(draftWm.scale * 100)}%</span>
            </div>
            <input
              type="range"
              min={0.65}
              max={1.4}
              step={0.05}
              value={draftWm.scale}
              onChange={(e) => setDraftWm({ ...draftWm, scale: parseFloat(e.target.value) })}
              className="mt-3 w-full accent-[#1b1b1b]"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => onSaveWatermark(draftWm)}
            className="rounded-xl bg-[#141414] px-6 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2c2c2c] cursor-pointer"
          >
            Save logo position
          </button>
          {draftWm.customLogoDataUrl && (
            <button
              type="button"
              onClick={() => setDraftWm({ ...draftWm, customLogoDataUrl: undefined })}
              className="rounded-xl border border-[#e6e1db] px-4 py-2.5 text-[13px] font-medium text-[#6f6a64] hover:text-[#141414] cursor-pointer"
            >
              Remove PNG & use text
            </button>
          )}
        </div>
      </section>

      {/* How to use mini guide */}
      <section className="rounded-[20px] border border-[#efeae6] bg-[#fff8f0] p-6">
        <div className="flex items-center gap-2 text-[#9f7942]">
          <BookOpen className="h-4 w-4" />
          <h3 className="text-[14px] font-semibold uppercase tracking-[0.14em]">How to use</h3>
        </div>
        <ol className="mt-3 grid gap-3 text-[13.5px] text-[#5e5954] md:grid-cols-3">
          <li className="rounded-xl border border-[#efe2cf] bg-white/80 p-3.5">
            <strong className="text-[#141414]">1. Create Client</strong>
            <p className="mt-1">Tap + New Wedding, fill client details, design their cover page, and attach their Google Drive link.</p>
          </li>
          <li className="rounded-xl border border-[#efe2cf] bg-white/80 p-3.5">
            <strong className="text-[#141414]">2. Brand & Gate</strong>
            <p className="mt-1">Drag your studio logo into place and turn on the Instagram follow gate to grow your page automatically.</p>
          </li>
          <li className="rounded-xl border border-[#efe2cf] bg-white/80 p-3.5">
            <strong className="text-[#141414]">3. Manage Leads</strong>
            <p className="mt-1">Reply directly to website inquiries inside Leads, update their stage, and convert them into clients in one click.</p>
          </li>
        </ol>
      </section>
    </div>
  );
}
