import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileJson,
  QrCode,
  ShieldCheck,
  X,
} from 'lucide-react';
import { WebsiteProject } from '../../types/project';
import {
  buildStandaloneHtml,
  buildZipArchive,
  generateQrCodeDataUrl,
  triggerFileDownload,
  validateShareUrl,
} from '../../services/exporter';
import { slugify } from '../../utils/id';

interface ExportShareModalProps {
  open: boolean;
  project: WebsiteProject;
  onClose: () => void;
  onUpdateProject: (updater: (prev: WebsiteProject) => WebsiteProject) => void;
  onOpenStandalonePreview: () => void;
}

export const ExportShareModal: React.FC<ExportShareModalProps> = ({
  open,
  project,
  onClose,
  onUpdateProject,
  onOpenStandalonePreview,
}) => {
  const [urlInput, setUrlInput] = useState(project.shareSettings.publicUrl || '');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [exportMessage, setExportMessage] = useState<string>('');
  const [isExportingZip, setIsExportingZip] = useState(false);

  const validation = validateShareUrl(urlInput);

  useEffect(() => {
    setUrlInput(project.shareSettings.publicUrl || '');
  }, [project.shareSettings.publicUrl]);

  useEffect(() => {
    let cancelled = false;
    if (!open || !validation.valid) {
      setQrDataUrl('');
      return;
    }
    generateQrCodeDataUrl(urlInput.trim())
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setQrDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [open, urlInput, validation.valid]);

  if (!open) return null;

  const baseSlug = slugify(project.name);

  const handleExportJson = () => {
    const json = JSON.stringify(project, null, 2);
    triggerFileDownload(json, `${baseSlug}.wpc.json`, 'application/json');
    onUpdateProject((prev) => ({ ...prev, status: 'exported' }));
    setExportMessage(`Exported ${baseSlug}.wpc.json`);
  };

  const handleExportHtml = () => {
    const html = buildStandaloneHtml(project);
    triggerFileDownload(html, `${baseSlug}.html`, 'text/html');
    onUpdateProject((prev) => ({ ...prev, status: 'exported' }));
    setExportMessage(`Exported standalone ${baseSlug}.html`);
  };

  const handleExportZip = async () => {
    setIsExportingZip(true);
    try {
      const blob = await buildZipArchive(project);
      triggerFileDownload(blob, `${baseSlug}-website.zip`, 'application/zip');
      onUpdateProject((prev) => ({ ...prev, status: 'exported' }));
      setExportMessage(`Exported full static package ${baseSlug}-website.zip`);
    } finally {
      setIsExportingZip(false);
    }
  };

  const handleSaveShareUrl = () => {
    onUpdateProject((prev) => ({
      ...prev,
      shareSettings: {
        publicUrl: urlInput.trim(),
        lastValidatedAt: new Date().toISOString(),
      },
    }));
  };

  const handleCopyUrl = async () => {
    if (!validation.valid) return;
    try {
      await navigator.clipboard.writeText(urlInput.trim());
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard fallback ignored
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(9, 9, 11, 0.78)' }}
      role="dialog"
      aria-modal="true"
      aria-label="Export and Share Website"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border shadow-2xl"
        style={{
          backgroundColor: 'var(--app-surface)',
          borderColor: 'var(--app-border)',
          color: 'var(--app-text)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-6 py-4"
          style={{ borderColor: 'var(--app-border)' }}
        >
          <div>
            <h2 className="text-base font-semibold">Export Website & QR Sharing</h2>
            <p className="mt-0.5 text-xs" style={{ color: 'var(--app-text-muted)' }}>
              Download independent website files or generate a verified public QR code.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 hover:opacity-80"
            style={{ color: 'var(--app-text-muted)' }}
            aria-label="Close export modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 text-xs">
          {/* Export Options */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
              1. Export Project & Independent Website
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <button
                type="button"
                onClick={handleExportZip}
                disabled={isExportingZip}
                className="flex flex-col items-start rounded-xl border p-4 text-left transition-colors hover:opacity-90"
                style={{
                  borderColor: 'var(--app-accent)',
                  backgroundColor: 'var(--app-accent-soft)',
                }}
              >
                <Archive className="h-5 w-5" style={{ color: 'var(--app-accent)' }} />
                <div className="mt-2.5 text-xs font-semibold">
                  {isExportingZip ? 'Packaging ZIP...' : 'Export Website ZIP'}
                </div>
                <p className="mt-1 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                  Multi-page HTML, `styles/site.css`, `scripts/site.js`, extracted `assets/`, and free hosting guide.
                </p>
              </button>

              <button
                type="button"
                onClick={handleExportHtml}
                className="flex flex-col items-start rounded-xl border p-4 text-left transition-colors hover:opacity-90"
                style={{
                  borderColor: 'var(--app-border)',
                  backgroundColor: 'var(--app-surface-elevated)',
                }}
              >
                <FileCode2 className="h-5 w-5" style={{ color: 'var(--app-accent)' }} />
                <div className="mt-2.5 text-xs font-semibold">Export Single HTML</div>
                <p className="mt-1 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                  Self-contained `.html` file with all pages, backgrounds, animations, and responsive styles embedded.
                </p>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="flex flex-col items-start rounded-xl border p-4 text-left transition-colors hover:opacity-90"
                style={{
                  borderColor: 'var(--app-border)',
                  backgroundColor: 'var(--app-surface-elevated)',
                }}
              >
                <FileJson className="h-5 w-5" style={{ color: 'var(--app-accent)' }} />
                <div className="mt-2.5 text-xs font-semibold">Export Project JSON</div>
                <p className="mt-1 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                  Complete `.wpc.json` backup that can be re-imported into WEB PAGE CREATION anytime.
                </p>
              </button>
            </div>

            {exportMessage && (
              <div
                className="mt-3 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs"
                style={{
                  borderColor: 'var(--app-success)',
                  backgroundColor: 'rgba(16, 185, 129, 0.1)',
                }}
              >
                <Check className="h-3.5 w-3.5" style={{ color: 'var(--app-success)' }} />
                <span>{exportMessage}</span>
              </div>
            )}
          </div>

          {/* QR Code & Public Sharing */}
          <div
            className="rounded-xl border p-4 space-y-4"
            style={{ borderColor: 'var(--app-border)', backgroundColor: 'var(--app-surface-elevated)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--app-text-muted)' }}>
                  2. QR Code & Shareable URL
                </h3>
                <p className="mt-0.5 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                  Deploy your exported ZIP for free on Netlify Drop, GitHub Pages, or Cloudflare Pages, then enter your live HTTPS URL below.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenStandalonePreview}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[11px] font-medium"
                style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Local Preview
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="https://your-site.netlify.app"
                className="flex-1 min-w-[220px] rounded-lg border px-3 py-2 text-xs"
                style={{
                  borderColor: 'var(--app-border-strong)',
                  backgroundColor: 'var(--app-surface)',
                  color: 'var(--app-text)',
                }}
              />
              <button
                type="button"
                onClick={handleSaveShareUrl}
                className="rounded-lg border px-3 py-2 text-xs font-medium"
                style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
              >
                Validate & Save
              </button>
              <button
                type="button"
                onClick={handleCopyUrl}
                disabled={!validation.valid}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-40"
                style={{ backgroundColor: 'var(--app-accent)' }}
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy URL'}
              </button>
            </div>

            {/* Honest Local vs Public Status Banner */}
            {urlInput.trim() && (
              <div
                className="flex items-start gap-2 rounded-lg border px-3 py-2 text-[11px]"
                style={{
                  borderColor: validation.isPublicHttps
                    ? 'var(--app-success)'
                    : validation.isLocalOnly
                    ? 'var(--app-warning)'
                    : 'var(--app-danger)',
                  backgroundColor: validation.isPublicHttps
                    ? 'rgba(16, 185, 129, 0.1)'
                    : validation.isLocalOnly
                    ? 'rgba(245, 158, 11, 0.1)'
                    : 'rgba(239, 68, 68, 0.1)',
                }}
              >
                {validation.isPublicHttps ? (
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" style={{ color: 'var(--app-success)' }} />
                ) : (
                  <AlertTriangle
                    className="mt-0.5 h-4 w-4 shrink-0"
                    style={{
                      color: validation.isLocalOnly ? 'var(--app-warning)' : 'var(--app-danger)',
                    }}
                  />
                )}
                <span>{validation.reason}</span>
              </div>
            )}

            {/* QR Code Display */}
            {qrDataUrl ? (
              <div className="flex flex-wrap items-center gap-5 pt-1">
                <div className="rounded-xl border bg-white p-2.5" style={{ borderColor: 'var(--app-border)' }}>
                  <img src={qrDataUrl} alt="Website Share QR Code" className="h-36 w-36" />
                </div>
                <div className="space-y-2">
                  <div className="text-xs font-semibold">
                    {validation.isLocalOnly
                      ? 'Local-Only QR Code (Not Public)'
                      : 'Public Share QR Code Ready'}
                  </div>
                  <p className="max-w-sm text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                    {validation.isLocalOnly
                      ? 'This QR encodes a local address and will only resolve on your local machine. Publish your ZIP to a free static host for public mobile scanning.'
                      : 'Scan with any phone camera to open your deployed public website.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => triggerFileDownload(qrDataUrlToBlob(qrDataUrl), `${baseSlug}-qr.png`, 'image/png')}
                    className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium"
                    style={{ borderColor: 'var(--app-border-strong)', backgroundColor: 'var(--app-surface)' }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download QR PNG
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[11px]" style={{ color: 'var(--app-text-muted)' }}>
                <QrCode className="h-4 w-4" />
                <span>Enter a valid URL above to generate a downloadable QR code.</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function qrDataUrlToBlob(dataUrl: string): Blob {
  const [, b64] = dataUrl.split(',');
  const bytes = atob(b64);
  const arr = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i++) arr[i] = bytes.charCodeAt(i);
  return new Blob([arr], { type: 'image/png' });
}
