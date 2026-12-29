import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import jsQR from 'jsqr';
import { Camera, ImageUp, QrCode, X } from 'lucide-react';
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
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);

  const [status, setStatus] = useState('Opening camera…');
  const [hasCamera, setHasCamera] = useState(true);
  const [error, setError] = useState('');

  function stopCamera() {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  function enterCode(raw: string) {
    const code = parseWeddingCode(raw);
    if (!code) {
      setError('That QR code doesn’t contain a valid Aurelia event code.');
      return;
    }
    setError('');
    stopCamera();
    onClose();
    navigate(`/w/${encodeURIComponent(code)}`);
  }

  useEffect(() => {
    if (!open) return;
    let active = true;
    setError('');

    function scanFrame() {
      if (!active) return;
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
        const w = Math.min(480, video.videoWidth);
        const h = Math.round(w * (video.videoHeight / video.videoWidth));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (ctx) {
          ctx.drawImage(video, 0, 0, w, h);
          const imageData = ctx.getImageData(0, 0, w, h);
          const decoded = jsQR(imageData.data, w, h, {
            inversionAttempts: 'dontInvert',
          });
          if (decoded && decoded.data) {
            const parsed = parseWeddingCode(decoded.data);
            if (parsed) {
              setStatus(`Found ${parsed} — opening gallery…`);
              enterCode(decoded.data);
              return;
            }
            setStatus('QR detected, but it isn’t an Aurelia event card. Try again.');
          }
        }
      }
      rafRef.current = requestAnimationFrame(scanFrame);
    }

    async function startCamera() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setHasCamera(false);
        setStatus('Camera unavailable in this browser. Upload a QR screenshot below or choose a demo card.');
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
        setStatus('Point your camera at the Aurelia QR card to enter automatically…');
        rafRef.current = requestAnimationFrame(scanFrame);
      } catch {
        setHasCamera(false);
        setStatus('Camera permission denied. Upload a QR image below or tap a demo card.');
      }
    }

    startCamera();

    return () => {
      active = false;
      stopCamera();
    };
  }, [open]);

  function handleUploadQrImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, img.width, img.height);
        const decoded = jsQR(data.data, img.width, img.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (decoded && decoded.data) {
          enterCode(decoded.data);
        } else {
          setError('Could not read a QR code from that image. Please try a clearer photo.');
        }
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#08080b] text-[#f5f1eb]"
        >
          <canvas ref={canvasRef} className="hidden" />

          <div className="flex items-center justify-between px-5 py-4 sm:px-8">
            <div className="flex items-center gap-2.5 text-sm font-medium text-[#f5f1eb]">
              <QrCode className="h-4 w-4 text-[#d4af72]" />
              <span>Scan Event QR Card</span>
            </div>
            <button
              type="button"
              onClick={() => {
                stopCamera();
                onClose();
              }}
              aria-label="Close scanner"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/10 text-white transition hover:bg-white/20 cursor-pointer"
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
                className="h-full w-full object-cover opacity-75"
              />
            ) : (
              <div className="flex flex-col items-center gap-3 text-center text-[#a59e94]">
                <div className="flex h-20 w-20 items-center justify-center rounded-full border border-[#d4af72]/35 bg-[#131318]">
                  <Camera className="h-8 w-8 text-[#d4af72]" />
                </div>
                <p className="max-w-xs text-sm">Camera preview paused. Upload a QR card image below.</p>
              </div>
            )}

            {/* Animated Champagne Viewfinder */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 h-[250px] w-[250px] -translate-x-1/2 -translate-y-1/2 rounded-3xl shadow-[0_0_0_100vmax_rgba(8,8,11,0.62)] sm:h-[290px] sm:w-[290px]">
              <span className="absolute -left-0.5 -top-0.5 h-10 w-10 rounded-tl-2xl border-l-[3px] border-t-[3px] border-[#d4af72]" />
              <span className="absolute -right-0.5 -top-0.5 h-10 w-10 rounded-tr-2xl border-r-[3px] border-t-[3px] border-[#d4af72]" />
              <span className="absolute -bottom-0.5 -left-0.5 h-10 w-10 rounded-bl-2xl border-b-[3px] border-l-[3px] border-[#d4af72]" />
              <span className="absolute -bottom-0.5 -right-0.5 h-10 w-10 rounded-br-2xl border-b-[3px] border-r-[3px] border-[#d4af72]" />
              <span className="animate-scanline absolute left-3 right-3 h-[2px] rounded-full bg-gradient-to-r from-transparent via-[#edd4a6] to-transparent shadow-[0_0_16px_rgba(237,212,166,0.95)]" />
            </div>
          </div>

          <div className="bg-gradient-to-t from-black/95 to-black/50 px-5 pb-8 pt-5 text-center backdrop-blur-md">
            <p className="mx-auto max-w-md text-sm leading-relaxed text-[#c9c3b9]">{status}</p>
            {error && (
              <p className="mx-auto mt-2 max-w-md text-xs font-medium text-rose-400">{error}</p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
              <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] px-5 text-xs font-bold uppercase tracking-[0.12em] text-[#0b0b0e] hover:brightness-110">
                <ImageUp className="h-4 w-4" />
                Upload QR Image
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadQrImage}
                  className="hidden"
                />
              </label>
              {DEMO_CODES.map((d) => (
                <button
                  key={d.code}
                  type="button"
                  onClick={() => enterCode(d.code)}
                  className="rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-medium text-[#f5f1eb] transition hover:border-[#d4af72] hover:bg-white/15 cursor-pointer"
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
