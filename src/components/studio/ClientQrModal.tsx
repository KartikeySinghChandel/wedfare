import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  MessageCircle,
  Printer,
  QrCode,
  X,
} from 'lucide-react';
import type { WeddingRecord } from '../../data/weddings';

interface ClientQrModalProps {
  open: boolean;
  wedding: WeddingRecord | null;
  studioName: string;
  onClose: () => void;
}

export default function ClientQrModal({
  open,
  wedding,
  studioName,
  onClose,
}: ClientQrModalProps) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [includePin, setIncludePin] = useState(true);
  const [copied, setCopied] = useState(false);

  const shareUrl = wedding
    ? `${window.location.origin}/w/${encodeURIComponent(wedding.code)}`
    : '';

  useEffect(() => {
    if (!open || !wedding) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 640,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#141414',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open, wedding, shareUrl]);

  function handleCopyLink() {
    if (!shareUrl) return;
    navigator.clipboard?.writeText(shareUrl).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDownloadCard() {
    if (!wedding || !qrDataUrl) return;
    const canvas = document.createElement('canvas');
    const W = 1080;
    const H = 1440;
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Warm luxury ivory card background
    ctx.fillStyle = '#fbfaf8';
    ctx.fillRect(0, 0, W, H);

    // Subtle double gold border
    ctx.strokeStyle = '#d8c3a5';
    ctx.lineWidth = 4;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.strokeStyle = '#efeae6';
    ctx.lineWidth = 2;
    ctx.strokeRect(66, 66, W - 132, H - 132);

    // Studio name top
    ctx.fillStyle = '#9f7942';
    ctx.font = '600 24px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(studioName.toUpperCase(), W / 2, 160);

    // Couple Title
    ctx.fillStyle = '#141414';
    ctx.font = 'italic 76px "Instrument Serif", Georgia, serif';
    ctx.fillText(wedding.couple, W / 2, 265);

    // City & Date
    ctx.fillStyle = '#6f6a64';
    ctx.font = '500 28px Inter, sans-serif';
    ctx.fillText(`${wedding.city}  ·  ${wedding.date}`, W / 2, 325);

    // Helper copy
    ctx.fillStyle = '#3a3a3a';
    ctx.font = '400 26px Inter, sans-serif';
    ctx.fillText('Scan to view & download all your photos', W / 2, 410);

    // White QR container shadow frame
    const qrSize = 540;
    const qrX = (W - qrSize) / 2;
    const qrY = 465;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(qrX - 36, qrY - 36, qrSize + 72, qrSize + 72);
    ctx.strokeStyle = '#e6e1db';
    ctx.lineWidth = 3;
    ctx.strokeRect(qrX - 36, qrY - 36, qrSize + 72, qrSize + 72);

    // Draw QR Image
    const img = new Image();
    img.src = qrDataUrl;
    await new Promise((res) => {
      img.onload = res;
      img.onerror = res;
    });
    ctx.drawImage(img, qrX, qrY, qrSize, qrSize);

    // Code & optional PIN
    ctx.fillStyle = '#141414';
    ctx.font = '700 34px Inter, sans-serif';
    ctx.fillText(`CODE: ${wedding.code}`, W / 2, 1135);

    if (includePin) {
      ctx.fillStyle = '#9f7942';
      ctx.font = '600 28px Inter, sans-serif';
      ctx.fillText(`FULL ALBUM PIN: ${wedding.pin}`, W / 2, 1190);
    }

    ctx.fillStyle = '#8a847c';
    ctx.font = '400 22px Inter, sans-serif';
    ctx.fillText(shareUrl, W / 2, 1280);

    ctx.fillStyle = '#a39d96';
    ctx.font = 'italic 26px "Instrument Serif", Georgia, serif';
    ctx.fillText('Powered by Aurelia', W / 2, 1340);

    const link = document.createElement('a');
    link.download = `${wedding.code}-QR-Card.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }

  const whatsappText = wedding
    ? `Hi! Here is your wedding photo album from ${studioName} for *${wedding.couple}*.\n\nScan the QR card or open this link directly:\n${shareUrl}\n\nWedding Code: *${wedding.code}*${
        includePin ? `\nFull Album PIN: *${wedding.pin}*` : ''
      }`
    : '';

  return (
    <AnimatePresence>
      {open && wedding && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm print:bg-white print:p-0"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12 }}
            className="w-full max-w-[460px] overflow-hidden rounded-[26px] border border-[#d4af72]/30 bg-[#131318] shadow-2xl print:max-w-none print:rounded-none print:border-0 print:shadow-none"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 print:hidden">
              <div className="flex items-center gap-2">
                <QrCode className="h-4 w-4 text-[#d4af72]" />
                <h2 className="text-[16px] font-semibold text-[#f5f1eb]">
                  Client QR Card
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-white/[0.07] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Printable Luxury Card */}
            <div className="p-6">
              <div className="rounded-[22px] border-2 border-[#d4af72]/35 bg-[#0b0b0e] p-6 text-center shadow-inner">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#d4af72]">
                  {studioName}
                </p>
                <h3 className="font-serif-display mt-2 text-[36px] italic leading-none text-[#f5f1eb]">
                  {wedding.couple}
                </h3>
                <p className="mt-1 text-[12.5px] text-[#a59e94]">
                  {wedding.city} · {wedding.date}
                </p>
                <p className="mt-3 text-[12px] text-[#b8b0a5]">
                  Scan to view & download all your photos
                </p>

                <div className="mx-auto mt-4 flex h-[220px] w-[220px] items-center justify-center rounded-2xl border border-white/[0.12] bg-white p-3 shadow-sm">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR code for ${wedding.couple}`}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-xs text-[#8d867b]">Generating QR…</span>
                  )}
                </div>

                <p className="mt-4 text-[14px] font-bold tracking-[0.12em] text-[#f5f1eb]">
                  CODE: {wedding.code}
                </p>
                {includePin && (
                  <p className="mt-0.5 text-[12.5px] font-semibold text-[#d4af72]">
                    Full Album PIN: {wedding.pin}
                  </p>
                )}
              </div>

              {/* Options & Actions */}
              <div className="mt-4 space-y-3 print:hidden">
                <label className="flex cursor-pointer items-center justify-between rounded-xl border border-white/[0.09] bg-[#101015] px-4 py-2.5 text-[13px] font-medium text-[#d4cdc3]">
                  <span>Show Couple Full-Album PIN on card</span>
                  <input
                    type="checkbox"
                    checked={includePin}
                    onChange={(e) => setIncludePin(e.target.checked)}
                    className="h-4 w-4 accent-[#d4af72]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#d4af72] to-[#b89150] text-[#0b0b0e] px-4 text-[13px] font-semibold text-white hover:brightness-110 cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                    Download PNG
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-white/[0.12] bg-white px-4 text-[13px] font-semibold text-[#f5f1eb] hover:bg-white/[0.06] cursor-pointer"
                  >
                    <Printer className="h-4 w-4" />
                    Print Card
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={handleCopyLink}
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-white/[0.12] bg-white px-3 text-[12.5px] font-semibold text-[#edd4a6] cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Link Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        Copy Link
                      </>
                    )}
                  </button>
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 text-[12.5px] font-semibold text-emerald-700 hover:bg-emerald-100"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Send on WhatsApp
                  </a>
                </div>

                <a
                  href={shareUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-center gap-1 text-[12px] text-[#9c958b] hover:text-[#f5f1eb]"
                >
                  Open guest album preview <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
