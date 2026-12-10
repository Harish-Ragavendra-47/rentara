import React, { useState } from 'react';
import { FileUp, Printer, FileText } from 'lucide-react';
import { Modal } from '../common/Modal';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { formatINR, formatIndianDate } from '../../utils/format';
import { useToast } from '../../contexts/ToastContext';

export const UploadAgreementModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { tenancies, properties, units, getTenantForTenancy, addAgreement, uploadDocument } = useAppData();
  const { addToast } = useToast();
  const activeTenancies = tenancies.filter((t) => t.status === 'active');

  const [tenancyId, setTenancyId] = useState(activeTenancies[0]?.id || '');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2027-10-31');
  const [monthlyRent, setMonthlyRent] = useState(16000);
  const [depositAmount, setDepositAmount] = useState(80000);
  const [registrationNo, setRegistrationNo] = useState('');
  const [fileName, setFileName] = useState('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      addToast({ type: 'error', title: 'Invalid file type', message: 'Please upload a PDF file.' });
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      addToast({ type: 'error', title: 'File too large', message: 'Maximum agreement upload size is 10 MB.' });
      return;
    }
    setFileName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const tcy = tenancies.find((t) => t.id === (tenancyId || activeTenancies[0]?.id));
    if (!tcy) return;
    const tenant = getTenantForTenancy(tcy.id);
    if (!tenant) return;

    const finalFileName = fileName || `Agreement_${tenant.name.replace(/\s+/g, '_')}.pdf`;
    addAgreement({
      tenancyId: tcy.id,
      tenantId: tenant.id,
      propertyId: tcy.propertyId,
      unitId: tcy.unitId,
      agreementNumber: `AGR-GN-${Math.floor(1000 + Math.random() * 9000)}`,
      templateName: 'Uploaded Signed Agreement PDF',
      startDate,
      endDate,
      monthlyRent,
      depositAmount,
      noticePeriod: '2 months',
      fileName: finalFileName,
      registrationNo: registrationNo || undefined,
      registerBy: startDate,
      status: 'active',
    });

    uploadDocument({
      category: 'rental_agreements',
      title: `Agreement PDF – ${tenant.name}`,
      propertyId: tcy.propertyId,
      unitId: tcy.unitId,
      tenantId: tenant.id,
      fileName: finalFileName,
      fileSize: '1.1 MB',
      verificationStatus: 'verified',
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Upload Rental Agreement PDF" subtitle="Stored in private organisation vault with expiry tracking">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold mb-1">Tenancy *</label>
          <select
            value={tenancyId}
            onChange={(e) => setTenancyId(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white"
          >
            {activeTenancies.map((tcy) => {
              const prop = properties.find((p) => p.id === tcy.propertyId);
              const unit = units.find((u) => u.id === tcy.unitId);
              const tenant = getTenantForTenancy(tcy.id);
              return (
                <option key={tcy.id} value={tcy.id}>
                  {tenant?.name} — {prop?.name} ({unit?.unitNumber})
                </option>
              );
            })}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold mb-1">Agreement Start Date *</label>
            <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Agreement Expiry Date *</label>
            <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Monthly Rent (₹)</label>
            <input type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Security Deposit (₹)</label>
            <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold mb-1">TN Rent Authority Registration No. (optional)</label>
          <input
            type="text"
            value={registrationNo}
            onChange={(e) => setRegistrationNo(e.target.value)}
            placeholder="e.g. TN-CBE-RA-2026-XXXX (90-day statutory registration)"
            className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
          />
        </div>

        <label className="block border-2 border-dashed border-border rounded-2xl p-6 text-center cursor-pointer hover:border-olive bg-canvas/50">
          <FileUp className="w-7 h-7 text-olive mx-auto mb-2" />
          <p className="text-sm font-semibold text-ink">
            {fileName ? fileName : 'Choose signed PDF agreement (max 10 MB)'}
          </p>
          <p className="text-xs text-muted mt-1">Uploaded privately with signed-URL access</p>
          <input type="file" accept="application/pdf" onChange={handleFileChange} className="hidden" />
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark">Save Agreement</button>
        </div>
      </form>
    </Modal>
  );
};

export const GenerateAgreementModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { tenancies, properties, units, getTenantForTenancy, addAgreement } = useAppData();
  const { currentUser, currentOrganization } = useAuth();
  const activeTenancies = tenancies.filter((t) => t.status === 'active');

  const [step, setStep] = useState<'configure' | 'preview'>('configure');
  const [template, setTemplate] = useState('Standard Residential (11 Months)');
  const [tenancyId, setTenancyId] = useState(activeTenancies[0]?.id || '');
  const [startDate, setStartDate] = useState('2026-12-15');
  const [endDate, setEndDate] = useState('2027-11-14');
  const [monthlyRent, setMonthlyRent] = useState(22000);
  const [depositAmount, setDepositAmount] = useState(100000);
  const [noticePeriod, setNoticePeriod] = useState('2 months');
  const [extraTerms, setExtraTerms] = useState('');

  const selectedTenancy = tenancies.find((t) => t.id === (tenancyId || activeTenancies[0]?.id));
  const selectedProp = properties.find((p) => p.id === selectedTenancy?.propertyId);
  const selectedUnit = units.find((u) => u.id === selectedTenancy?.unitId);
  const selectedTenant = selectedTenancy ? getTenantForTenancy(selectedTenancy.id) : undefined;

  const handleSaveGenerated = () => {
    if (!selectedTenancy || !selectedTenant) return;
    addAgreement({
      tenancyId: selectedTenancy.id,
      tenantId: selectedTenant.id,
      propertyId: selectedTenancy.propertyId,
      unitId: selectedTenancy.unitId,
      agreementNumber: `AGR-GN-${Math.floor(1000 + Math.random() * 9000)}`,
      templateName: template,
      startDate,
      endDate,
      monthlyRent,
      depositAmount,
      noticePeriod,
      fileName: `${selectedProp?.name.split(' ')[0] || 'Unit'}_${selectedUnit?.unitNumber}_Generated.pdf`,
      status: 'renewal_in_progress',
      notes: extraTerms || 'Generated from Rentara configurable template for physical/offline signing.',
    });
    setStep('configure');
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Generate Agreement PDF from Template"
      subtitle="Draft an 11-month agreement for print/PDF export and Tamil Nadu Rent Authority compliance"
      maxWidthClass="max-w-3xl"
    >
      {step === 'configure' ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1">Template *</label>
              <select value={template} onChange={(e) => setTemplate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option>Standard Residential (11 Months)</option>
                <option>Furnished Residential (11 Months)</option>
                <option>Commercial Premises</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Tenancy *</label>
              <select value={tenancyId} onChange={(e) => setTenancyId(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                {activeTenancies.map((tcy) => {
                  const p = properties.find((pr) => pr.id === tcy.propertyId);
                  const u = units.find((un) => un.id === tcy.unitId);
                  const ten = getTenantForTenancy(tcy.id);
                  return (
                    <option key={tcy.id} value={tcy.id}>
                      {ten?.name} — {p?.name} ({u?.unitNumber})
                    </option>
                  );
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Start Date</label>
              <input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">End Date</label>
              <input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Monthly Rent (₹)</label>
              <input type="number" value={monthlyRent} onChange={(e) => setMonthlyRent(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Security Deposit (₹)</label>
              <input type="number" value={depositAmount} onChange={(e) => setDepositAmount(Number(e.target.value))} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Notice Period</label>
              <select value={noticePeriod} onChange={(e) => setNoticePeriod(e.target.value)} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
                <option>1 month</option>
                <option>2 months</option>
                <option>3 months</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold mb-1">Additional Mutually Agreed Terms</label>
            <textarea
              rows={3}
              value={extraTerms}
              onChange={(e) => setExtraTerms(e.target.value)}
              placeholder="Optional clauses (e.g. parking allocation, society maintenance responsibility)"
              className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl"
            />
          </div>

          <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <strong>Tamil Nadu Tenancy Compliance Note:</strong> Agreements in Tamil Nadu must be registered with the Rent Authority within 90 days of execution under the Tamil Nadu Regulation of Rights and Responsibilities of Landlords and Tenants Act, 2017.
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
            <button
              type="button"
              onClick={() => setStep('preview')}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark"
            >
              <FileText className="w-4 h-4" /> Preview Printable Agreement
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="p-6 border border-border rounded-xl bg-white font-serif text-sm leading-relaxed space-y-4 print-only-sheet max-h-[55vh] overflow-y-auto">
            <h3 className="text-center text-base font-bold uppercase tracking-wider">
              {template} — Rental Agreement
            </h3>
            <p className="text-center text-xs text-muted">
              Executed between {currentUser?.name} ({currentOrganization?.name}) and {selectedTenant?.name}
            </p>
            <p>
              <strong>1. Premises:</strong> The Landlord lets to the Tenant Unit <strong>{selectedUnit?.unitNumber}</strong> at{' '}
              <strong>{selectedProp?.name}</strong>, {selectedProp?.address}, {selectedProp?.city} ({selectedProp?.pinCode}).
            </p>
            <p>
              <strong>2. Term:</strong> From <strong>{formatIndianDate(startDate)}</strong> to{' '}
              <strong>{formatIndianDate(endDate)}</strong>.
            </p>
            <p>
              <strong>3. Monthly Rent & Deposit:</strong> Monthly rent is <strong>{formatINR(monthlyRent)}</strong> payable on or before the 5th of each month. Refundable security deposit held: <strong>{formatINR(depositAmount)}</strong>.
            </p>
            <p>
              <strong>4. Notice & Termination:</strong> Either party may terminate by providing <strong>{noticePeriod}</strong> prior written notice.
            </p>
            {extraTerms && (
              <p>
                <strong>5. Additional Terms:</strong> {extraTerms}
              </p>
            )}
            <div className="grid grid-cols-2 gap-8 pt-10 text-xs">
              <div className="border-t border-ink/40 pt-2">Landlord Signature ({currentUser?.name})</div>
              <div className="border-t border-ink/40 pt-2">Tenant Signature ({selectedTenant?.name})</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-between gap-2 no-print">
            <button type="button" onClick={() => setStep('configure')} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">
              ← Edit Terms
            </button>
            <div className="flex gap-2">
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-border text-sm font-semibold hover:bg-canvas">
                <Printer className="w-4 h-4" /> Print / Save PDF
              </button>
              <button type="button" onClick={handleSaveGenerated} className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark">
                Save Agreement Version
              </button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
};
