import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  FileDown,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Send,
  Share2,
  X,
} from 'lucide-react';

export interface ShareCardPayload {
  title: string;
  subtitle: string;
  riskLabel: string;
  riskHex: string;
  summaryLines: string[];
  risks: string[];
  precautions: string[];
  gear: string[];
  shareUrl?: string;
  fileSlug: string;
}

interface ShareModalProps {
  open: boolean;
  onClose: () => void;
  payload: ShareCardPayload;
  onExportPdf: () => void;
}

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.replace(/\s+/g, ' ').trim().split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function generateSharePngBlob(payload: ShareCardPayload): Promise<Blob | null> {
  return new Promise((resolve) => {
    const width = 1080;
    const height = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve(null);
      return;
    }

    // Crisp pure white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);

    // Subtle top luminous blue wash
    const grad = ctx.createLinearGradient(0, 0, width, 240);
    grad.addColorStop(0, '#EFF6FF');
    grad.addColorStop(1, '#FFFFFF');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, 240);

    // Top cobalt bar
    ctx.fillStyle = '#0F62FE';
    ctx.fillRect(0, 0, width, 14);

    // Outer subtle border
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 2;
    drawRoundedRect(ctx, 28, 36, width - 56, height - 72, 32);
    ctx.stroke();

    // Brand typography wordmark
    ctx.fillStyle = '#0B1221';
    ctx.font = '800 34px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Career', 72, 108);
    const wCareer = ctx.measureText('Career').width;
    ctx.fillStyle = '#0F62FE';
    ctx.font = 'italic 400 40px "Instrument Serif", Georgia, serif';
    ctx.fillText('based', 72 + wCareer + 8, 108);
    const wBased = ctx.measureText('based').width;
    ctx.fillStyle = '#0B1221';
    ctx.font = '800 34px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('diseases.', 72 + wCareer + 8 + wBased + 8, 108);

    // Risk badge
    ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, sans-serif';
    const badgeW = ctx.measureText(payload.riskLabel).width + 44;
    ctx.fillStyle = payload.riskHex;
    drawRoundedRect(ctx, width - 72 - badgeW, 74, badgeW, 46, 23);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(payload.riskLabel, width - 72 - badgeW + 22, 105);

    // Main Title
    let y = 185;
    ctx.fillStyle = '#0B1221';
    ctx.font = '800 50px "Plus Jakarta Sans", -apple-system, sans-serif';
    const titleLines = wrapCanvasText(ctx, payload.title, width - 144, 2);
    for (const line of titleLines) {
      ctx.fillText(line, 72, y);
      y += 60;
    }

    // Subtitle
    ctx.fillStyle = '#334155';
    ctx.font = '600 24px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText(payload.subtitle.slice(0, 80), 72, y + 6);
    y += 46;

    // Divider
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(72, y, width - 144, 2);
    y += 38;

    const drawSection = (
      heading: string,
      accent: string,
      bg: string,
      items: string[],
      maxItems: number
    ) => {
      if (!items.length || y > 1140) return;
      const shown = items.slice(0, maxItems);
      const boxTop = y;
      ctx.font = '700 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      const innerStart = y + 54;
      let tempY = innerStart;
      const wrappedRows: string[][] = [];
      ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      for (const item of shown) {
        const wLines = wrapCanvasText(ctx, `•  ${item}`, width - 208, 2);
        wrappedRows.push(wLines);
        tempY += wLines.length * 30 + 12;
      }
      const boxH = tempY - boxTop + 12;
      ctx.fillStyle = bg;
      drawRoundedRect(ctx, 72, boxTop, width - 144, boxH, 22);
      ctx.fill();
      ctx.fillStyle = accent;
      drawRoundedRect(ctx, 72, boxTop, 10, boxH, 5);
      ctx.fill();

      ctx.fillStyle = accent;
      ctx.font = '800 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      ctx.fillText(heading.toUpperCase(), 104, boxTop + 36);

      let lineY = innerStart + 10;
      ctx.fillStyle = '#0B1221';
      ctx.font = '500 22px "Plus Jakarta Sans", -apple-system, sans-serif';
      for (const row of wrappedRows) {
        for (const l of row) {
          ctx.fillText(l, 104, lineY);
          lineY += 30;
        }
        lineY += 12;
      }
      y = boxTop + boxH + 26;
    };

    drawSection('Top Occupational Risks', '#BE123C', '#FFF1F2', payload.risks, 4);
    drawSection('Daily Precautions', '#047857', '#ECFDF5', payload.precautions, 4);
    drawSection('Protective Gear to Use', '#0369A1', '#F0F9FF', payload.gear, 4);

    // Footer disclaimer (privacy-safe & non-diagnostic)
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(72, height - 118, width - 144, 2);
    ctx.fillStyle = '#334155';
    ctx.font = '600 18px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Free Open-Source Worker Health Awareness  ·  Educational prevention guide', 72, height - 80);
    ctx.fillStyle = '#475569';
    ctx.font = '500 16px "Plus Jakarta Sans", -apple-system, sans-serif';
    ctx.fillText('Not a medical diagnosis. Consult a doctor for persistent or worsening symptoms.', 72, height - 54);

    canvas.toBlob((blob) => resolve(blob), 'image/png', 0.95);
  });
}

export function ShareModal({ open, onClose, payload, onExportPdf }: ShareModalProps) {
  const [copied, setCopied] = useState(false);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageDone, setImageDone] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open) {
      setCopied(false);
      setImageDone(false);
      setStatusError(null);
    }
  }, [open]);

  if (!open) return null;

  const currentUrl =
    payload.shareUrl || (typeof window !== 'undefined' ? window.location.origin : '');

  const shareText = [
    `Career based diseases — ${payload.title}`,
    payload.subtitle,
    '',
    ...payload.summaryLines,
    ...(payload.risks.length
      ? ['Top Risks:', ...payload.risks.slice(0, 4).map((r) => `• ${r}`), '']
      : []),
    ...(payload.precautions.length
      ? ['Daily Precautions:', ...payload.precautions.slice(0, 4).map((p) => `• ${p}`), '']
      : []),
    ...(payload.gear.length
      ? ['Helpful Protective Gear:', ...payload.gear.slice(0, 4).map((g) => `• ${g}`), '']
      : []),
    currentUrl ? `Open guide: ${currentUrl}` : '',
    'Educational prevention guide (not a medical diagnosis). Please do not attach personal medical IDs.',
  ]
    .filter((line, idx, arr) => !(line === '' && arr[idx - 1] === ''))
    .join('\n');

  const safeSlug = payload.fileSlug.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 60) || 'health-guide';
  const encodedText = encodeURIComponent(shareText);
  const encodedSubject = encodeURIComponent(`Prevention Guide: ${payload.title} — Career based diseases`);
  const encodedUrl = encodeURIComponent(currentUrl);

  const whatsappUrl = `https://wa.me/?text=${encodedText}`;
  const emailUrl = `mailto:?subject=${encodedSubject}&body=${encodedText}`;
  const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(`${payload.title} — ${payload.riskLabel}\n\n${payload.precautions.slice(0, 2).join(' · ')}`)}`;
  const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${payload.title} (${payload.riskLabel}) — Free occupational disease prevention guide.`)}&url=${encodedUrl}`;

  const handleCopy = async () => {
    setStatusError(null);
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setStatusError('Clipboard permission blocked in this browser. Select the preview text below to copy manually.');
    }
  };

  const handleDownloadImage = async () => {
    setImageBusy(true);
    setStatusError(null);
    try {
      const blob = await generateSharePngBlob(payload);
      if (!blob) throw new Error('Image rendering failed');
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `career-based-diseases-${safeSlug}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setImageDone(true);
      setTimeout(() => setImageDone(false), 2500);
    } catch {
      setStatusError('Could not generate the share image in this browser. Try PDF export instead.');
    } finally {
      setImageBusy(false);
    }
  };

  const handleNativeShare = async () => {
    if (!navigator.share) return;
    setStatusError(null);
    try {
      const blob = await generateSharePngBlob(payload);
      if (blob && typeof File !== 'undefined') {
        const file = new File([blob], `career-based-diseases-${safeSlug}.png`, { type: 'image/png' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({
            title: `${payload.title} — Career based diseases`,
            text: shareText,
            files: [file],
          });
          return;
        }
      }
      await navigator.share({
        title: `${payload.title} — Career based diseases`,
        text: shareText,
      });
    } catch {
      // User dismissed native share dialog
    }
  };

  const handlePdf = () => {
    onClose();
    setTimeout(() => onExportPdf(), 180);
  };

  const canNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0B1221]/45 backdrop-blur-sm no-print"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-3xl shadow-[0_28px_70px_rgba(11,18,33,0.22)] overflow-hidden animate-fade-up">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <h2 id="share-modal-title" className="font-display text-lg font-extrabold text-[#0B1221]">
              Share Prevention Guide
            </h2>
            <p className="text-xs font-medium text-[#334155] truncate max-w-[320px]">
              {payload.title}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close share options"
            className="w-9 h-9 rounded-full border border-slate-200 flex items-center justify-center text-[#1E293B] hover:border-slate-400 hover:bg-slate-50 cursor-pointer shrink-0"
          >
            <X size={16} />
          </button>
        </div>

        {/* Share Channel Grid */}
        <div className="p-6 space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 transition-colors"
            >
              <MessageCircle size={22} className="text-emerald-700" />
              <span className="text-xs font-bold">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={handlePdf}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-900 transition-colors cursor-pointer"
            >
              <FileDown size={22} className="text-rose-700" />
              <span className="text-xs font-bold">Save as PDF</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadImage}
              disabled={imageBusy}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-900 transition-colors cursor-pointer disabled:opacity-60"
            >
              {imageDone ? (
                <Check size={22} className="text-emerald-700" />
              ) : (
                <ImageIcon size={22} className="text-[#0F62FE]" />
              )}
              <span className="text-xs font-bold">
                {imageBusy ? 'Creating...' : imageDone ? 'PNG Saved!' : 'Save Image'}
              </span>
            </button>

            <a
              href={emailUrl}
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0B1221] transition-colors"
            >
              <Mail size={22} className="text-[#1E293B]" />
              <span className="text-xs font-bold">Email</span>
            </a>

            <a
              href={telegramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-sky-200 bg-sky-50 hover:bg-sky-100 text-sky-900 transition-colors"
            >
              <Send size={22} className="text-sky-700" />
              <span className="text-xs font-bold">Telegram</span>
            </a>

            <a
              href={xUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border border-slate-200 bg-white hover:bg-slate-50 text-[#0B1221] transition-colors"
            >
              <span className="text-lg font-extrabold leading-none h-[22px] flex items-center">𝕏</span>
              <span className="text-xs font-bold">Post on X</span>
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-white bg-[#0F62FE] hover:bg-[#004EEB] rounded-xl cursor-pointer transition-colors"
            >
              {copied ? <Check size={14} /> : <Copy size={14} />}
              {copied ? 'Copied Summary!' : 'Copy Full Summary'}
            </button>

            {canNativeShare && (
              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-bold text-[#0B1221] bg-white border border-slate-300 hover:border-blue-500 rounded-xl cursor-pointer transition-colors"
              >
                <Share2 size={14} />
                More Apps
              </button>
            )}
          </div>

          {statusError && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-xs font-medium text-amber-900">
              {statusError}
            </div>
          )}

          {/* Privacy reminder */}
          <p className="text-[11px] font-medium text-[#334155] leading-relaxed bg-blue-50/70 border border-blue-200/70 rounded-xl px-3.5 py-2.5">
            <strong className="text-[#0B1221]">Privacy note:</strong> Shared cards include only general job prevention guidance — no names, accounts, or medical record data. In the PDF print dialog, choose <strong>“Save as PDF”</strong>.
          </p>
        </div>
      </div>
    </div>
  );
}
