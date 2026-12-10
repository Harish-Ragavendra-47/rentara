import React, { useState } from 'react';
import { Eye, FolderLock } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { DocumentPreviewModal } from '../../components/modals/DocumentPreviewModal';
import { formatIndianDate } from '../../utils/format';
import { DocumentRecord } from '../../types';

export const TenantDocumentsPage: React.FC = () => {
  const { documents } = useAppData();
  const [selected, setSelected] = useState<DocumentRecord | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Permitted Files"
        title="My Documents"
        subtitle="Access your tenancy agreement, move-in handover records, and verified payment receipts."
      />

      {documents.length === 0 ? (
        <EmptyState
          icon={FolderLock}
          title="No documents shared yet"
          description="Documents uploaded for your tenancy will appear here."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-border rounded-2xl p-5 shadow-card flex items-center justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="text-sm font-bold text-ink truncate">{doc.title}</div>
                <div className="text-xs text-muted mt-0.5">
                  {doc.fileName} · {doc.fileSize} · {formatIndianDate(doc.uploadedAt)}
                </div>
                <div className="mt-2">
                  <StatusBadge status={doc.verificationStatus} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(doc)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-border text-xs font-bold hover:bg-canvas shrink-0"
              >
                <Eye className="w-3.5 h-3.5" /> View
              </button>
            </div>
          ))}
        </div>
      )}

      <DocumentPreviewModal document={selected} onClose={() => setSelected(null)} />
    </div>
  );
};
