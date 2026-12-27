import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, QrCode, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { parseWeddingCode } from '../data/weddings';

interface QrScannerModalProps {
  open: boolean;
  onClose: () => void;
}

const DEMO_CODES = [
  { code: 'ANVI-9SJV', label: 'Anvi & Kabir' },
  { code: 'MEHR-4KLP', label: 'Meher & Arjun' },
  { code: 'RIYA-8BDY', label: 'Riya’s 1st Birthday' },
];

export default function QrScannerModal({ open, onClose }: QrScannerModalProps) {
  const navigate = useNavigate();
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState('Opening camera…');
  const [hasCamera, setHasCamera] = useState(true);

  useEffect(() => {
    if (!open) return;
    let active = true;

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCamera(false);
        setStatus(
          'This browser can’t open the camera directly. Choose a demo wedding card below or type the wedding code.'
        );
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } },
        });
        if (!active) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setHasCamera(true);
        setStatus('Hold the QR card from your photographer inside the frame…');
      } catch {
        setHasCamera(false);
        setStatus(
          'Camera permission unavailable. You can tap a wedding QR card below to preview instantly.'
        );
      }
    }

    startCamera();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [open]);

  function openCode(raw: string) {
    const code = parseWeddingCode(raw);
    if (!code) return;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    onClose();
    navigate(`/w/${encodeURIComponent(code)}`);
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#08090c] text-white"
        >
          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <div className="flex items-center gap-2.5 text-sm font-medium text-white/85">
              <QrCode className="h-4 w-4 text-[#c8a26a]" />
              <span>Scan Wedding QR Card</span>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close scanner"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4">
            {hasCamera ? (
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover opacity-70"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center text-white/55">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/15 bg-white/5">
                  <Camera className="h-8 w-8 text-[#c8a26a]" />
                </div>
                <p className="max-w-xs text-sm">Camera preview paused in this browser.</p>
              </div>
            )}

            {/* Animated Viewfinder */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[260px] w-[260px] -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-[0_0_0_100vmax_rgba(5,7,11,0.58)] sm:h-[290px] sm:w-[290px]">
              <span className="absolute -left-0.5 -top-0.5 h-10 w-10 rounded-tl-2xl border-l-[3px] border-t-[3px] border-white" />
              <span className="absolute -right-0.5 -top-0.5 h-10 w-10 rounded-tr-2xl border-r-[3px] border-t-[3px] border-white" />
              <span className="absolute -bottom-0.5 -left-0.5 h-10 w-10 rounded-bl-2xl border-b-[3px] border-l-[3px] border-white" />
              <span className="absolute -bottom-0.5 -right-0.5 h-10 w-10 rounded-br-2xl border-b-[3px] border-r-[3px] border-white" />
              <span className="animate-scanline absolute left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#e8c896] to-transparent shadow-[0_0_16px_rgba(232,200,150,0.9)]" />
            </div>
          </div>

          <div className="bg-gradient-to-t from-black/90 to-black/40 px-5 pb-8 pt-5 text-center backdrop-blur-sm">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#c9cfda]">{status}</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {DEMO_CODES.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => openCode(d.code)}
                  className="rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white transition hover:border-[#c8a26a] hover:bg-white/20 cursor-pointer"
                >
                  {d.label} · {d.code}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
