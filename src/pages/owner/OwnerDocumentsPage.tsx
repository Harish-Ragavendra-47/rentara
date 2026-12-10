import React, { useMemo, useState } from 'react';
import { Eye, FolderLock, Lock, Upload } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { DocumentPreviewModal } from '../../components/modals/DocumentPreviewModal';
import { formatIndianDate } from '../../utils/format';
import { DocumentCategory, DocumentRecord } from '../../types';
import { useToast } from '../../contexts/ToastContext';

const CATEGORIES: { id: DocumentCategory | 'all'; label: string }[] = [
  { id: 'all', label: 'All Documents' },
  { id: 'rental_agreements', label: 'Rental Agreements' },
  { id: 'property_documents', label: 'Property Documents' },
  { id: 'tenant_documents', label: 'Tenant Documents' },
  { id: 'payment_receipts', label: 'Payment Receipts' },
  { id: 'expense_receipts', label: 'Expense Receipts' },
];

export const DocumentsPage: React.FC = () => {
  const { documents, properties, uploadDocument } = useAppData();
  const { addToast } = useToast();

  const [cat, setCat] = useState<DocumentCategory | 'all'>('all');
  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [openUpload, setOpenUpload] = useState(false);

  const [title, setTitle] = useState('');
  const [uploadCat, setUploadCat] = useState<DocumentCategory>('property_documents');
  const [propertyId, setPropertyId] = useState(properties[0]?.id || '');
  const [fileName, setFileName] = useState('');
  const [fileSize, setFileSize] = useState('1.0 MB');

  const filtered = useMemo(
    () => documents.filter((d) => cat === 'all' || d.category === cat),
    [documents, cat]
  );

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast({ type: 'error', title: 'File exceeds 10 MB limit' });
      return;
    }
    setFileName(file.name);
    setFileSize(`${Math.max(1, Math.round(file.size / 1024))} KB`);
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    uploadDocument({
      category: uploadCat,
      title,
      propertyId: propertyId || undefined,
      fileName: fileName || `${title.toLowerCase().replace(/\s+/g, '_')}.pdf`,
      fileSize,
      verificationStatus: 'verified',
    });
    setTitle('');
    setFileName('');
    setOpenUpload(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Private Document Vault"
        title="Documents"
        subtitle="All documents are stored privately by organisation. Public URLs are never exposed."
        actions={
          <button
            type="button"
            onClick={() => setOpenUpload(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
          >
            <Upload className="w-4 h-4" /> Upload Document
          </button>
        }
      />

      <div className="p-3.5 rounded-xl bg-olive-soft/60 border border-olive/20 flex items-center gap-2.5 text-xs text-olive-dark">
        <Lock className="w-4 h-4 shrink-0" />
        <span>
          <strong>Private Bucket Security:</strong> Files are scoped to your organisation and served only via authenticated, permission-checked signed URLs.
        </span>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCat(c.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors ${
              cat === c.id
                ? 'bg-olive text-white border-olive'
                : 'bg-white text-ink border-border hover:bg-canvas'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderLock}
          title="No documents in this category"
          description="Upload agreements, property ownership records, or receipts to keep them organised."
        />
      ) : (
        <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
                <th className="py-3 px-4">Document Title</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Uploaded</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Preview / Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((doc) => {
                const prop = properties.find((p) => p.id === doc.propertyId);
                return (
                  <tr key={doc.id} className="hover:bg-canvas/50">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-ink">{doc.title}</div>
                      <div className="text-xs text-muted">{doc.fileName} · {doc.fileSize}</div>
                    </td>
                    <td className="py-3.5 px-4 text-xs capitalize text-muted">
                      {doc.category.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-ink">
                      {prop?.name || 'Organisation-wide'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-muted">{formatIndianDate(doc.uploadedAt)}</td>
                    <td className="py-3.5 px-4"><StatusBadge status={doc.verificationStatus} /></td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setPreviewDoc(doc)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border text-xs font-semibold hover:bg-canvas"
                      >
                        <Eye className="w-3.5 h-3.5" /> Preview
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <DocumentPreviewModal document={previewDoc} onClose={() => setPreviewDoc(null)} />

      <Modal open={openUpload} onClose={() => setOpenUpload(false)} title="Upload Private Document">
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label className="block text-xs font-bold mb-1">Document Title *</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Property Tax Receipt 2026" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold mb-1">Category *</label>
              <select value={uploadCat} onChange={(e) => setUploadCat(e.target.value as DocumentCategory)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option value="property_documents">Property Documents</option>
                <option value="rental_agreements">Rental Agreements</option>
                <option value="tenant_documents">Tenant Documents</option>
                <option value="payment_receipts">Payment Receipts</option>
                <option value="expense_receipts">Expense Receipts</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Property</label>
              <select value={propertyId} onChange={(e) => setPropertyId(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Choose File (PDF, JPG, PNG · max 10 MB)</label>
            <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleFilePick} className="text-xs text-muted" />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setOpenUpload(false)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Upload to Vault</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
