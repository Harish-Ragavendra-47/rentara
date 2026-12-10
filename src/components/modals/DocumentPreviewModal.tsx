import React from 'react';
import { Lock, Download, ShieldCheck } from 'lucide-react';
import { Modal } from '../common/Modal';
import { DocumentRecord } from '../../types';
import { formatIndianDate } from '../../utils/format';
import { StatusBadge } from '../common/StatusBadge';
import { useToast } from '../../contexts/ToastContext';

interface DocumentPreviewModalProps {
  document: DocumentRecord | null;
  onClose: () => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({ document, onClose }) => {
  const { addToast } = useToast();
  if (!document) return null;

  const handleSignedDownload = () => {
    addToast({
      type: 'info',
      title: 'Signed temporary download prepared (demo)',
      message: `Private file "${document.fileName}" scoped to your organisation.`,
    });
  };

  return (
    <Modal
      open={Boolean(document)}
      onClose={onClose}
      title={document.title}
      subtitle={`Private Vault File · ${document.fileName}`}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-4">
        <div className="p-4 rounded-xl bg-olive-soft/60 border border-olive/20 flex items-start gap-3">
          <Lock className="w-5 h-5 text-olive-dark shrink-0 mt-0.5" />
          <div className="text-xs text-olive-dark leading-relaxed">
            <strong>Private Storage Access:</strong> Document URLs are never exposed publicly. In production, Django verifies organisation and tenancy permissions before issuing a short-lived signed download URL.
          </div>
        </div>

        <div className="border border-border rounded-xl p-4 space-y-2.5 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">File Name</span>
            <span className="font-semibold text-ink">{document.fileName}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Category</span>
            <span className="font-semibold capitalize">{document.category.replace(/_/g, ' ')}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">File Size</span>
            <span className="font-semibold">{document.fileSize}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Uploaded On</span>
            <span className="font-semibold">{formatIndianDate(document.uploadedAt)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-muted">Verification Status</span>
            <StatusBadge status={document.verificationStatus} />
          </div>
        </div>

        <div className="h-44 rounded-xl border border-dashed border-border bg-canvas flex flex-col items-center justify-center text-center p-4">
          <ShieldCheck className="w-8 h-8 text-olive mb-2" />
          <p className="text-xs font-semibold text-ink">Protected Document Preview</p>
          <p className="text-[11px] text-muted mt-0.5">
            Preview rendered inside authenticated session for {document.fileName}
          </p>
        </div>

        <div className="flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-canvas"
          >
            Close
          </button>
          <button
            type="button"
            onClick={handleSignedDownload}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark"
          >
            <Download className="w-4 h-4" /> Download via Signed Link
          </button>
        </div>
      </div>
    </Modal>
  );
};
