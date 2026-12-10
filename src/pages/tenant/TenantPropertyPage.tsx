import React from 'react';
import { Building2, Mail, MapPin, Phone, UserCheck } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { formatINR } from '../../utils/format';

export const TenantPropertyPage: React.FC = () => {
  const { properties, units, rentTerms, tenancies } = useAppData();
  const { currentOrganization, allUsers, allMemberships } = useAuth();

  const property = properties[0];
  const unit = units[0];
  const tenancy = tenancies[0];
  const rentTerm = rentTerms.find((r) => r.tenancyId === tenancy?.id);

  const ownerUser = allUsers.find((u) => u.id === currentOrganization?.ownerUserId);
  const managerMem = allMemberships.find(
    (m) => m.orgId === currentOrganization?.id && m.role === 'manager' && m.status === 'active'
  );
  const managerUser = allUsers.find((u) => u.id === managerMem?.userId);

  if (!property || !unit) {
    return (
      <div className="p-8 bg-white border border-border rounded-2xl text-sm text-muted">
        No property assigned to this tenant account yet.
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="My Residence"
        title="My Property"
        subtitle="Only information permitted for your active unit tenancy is displayed."
      />

      <div className="bg-white border border-border rounded-2xl overflow-hidden shadow-card grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <img
            src={property.imageUrl}
            alt={property.name}
            className="w-full h-64 lg:h-full object-cover"
          />
        </div>
        <div className="lg:col-span-7 p-6 space-y-5">
          <div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-olive">
              {property.type}
            </span>
            <h2 className="text-2xl font-black text-ink mt-1">{property.name}</h2>
            <p className="text-sm text-muted flex items-center gap-1.5 mt-1">
              <MapPin className="w-4 h-4 text-olive shrink-0" />
              {property.address}, {property.city}, {property.state} - {property.pinCode}
            </p>
          </div>

          <p className="text-sm text-muted leading-relaxed">{property.description}</p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-xl bg-canvas border border-border">
              <div className="text-[11px] text-muted">Unit Number</div>
              <div className="text-sm font-extrabold text-ink mt-0.5">{unit.unitNumber}</div>
            </div>
            <div className="p-3 rounded-xl bg-canvas border border-border">
              <div className="text-[11px] text-muted">Floor</div>
              <div className="text-sm font-extrabold text-ink mt-0.5">{unit.floor}</div>
            </div>
            <div className="p-3 rounded-xl bg-canvas border border-border">
              <div className="text-[11px] text-muted">Unit Type</div>
              <div className="text-sm font-extrabold text-ink mt-0.5">{unit.unitType}</div>
            </div>
            <div className="p-3 rounded-xl bg-canvas border border-border">
              <div className="text-[11px] text-muted">Monthly Rent</div>
              <div className="text-sm font-extrabold text-olive-dark mt-0.5">
                {formatINR(rentTerm?.amount ?? unit.monthlyRent)}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-border">
            <div className="p-4 rounded-xl bg-sage/60 border border-border space-y-1.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-olive-dark">
                <Building2 className="w-4 h-4" /> Landlord / Organisation
              </div>
              <div className="text-sm font-bold text-ink">
                {ownerUser?.name || 'Owner'} ({currentOrganization?.name})
              </div>
              <div className="text-xs text-muted flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" /> {ownerUser?.phone}
              </div>
              <div className="text-xs text-muted flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5" /> {ownerUser?.email}
              </div>
            </div>

            {managerUser && (
              <div className="p-4 rounded-xl bg-sage/60 border border-border space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-bold text-olive-dark">
                  <UserCheck className="w-4 h-4" /> Property Manager Contact
                </div>
                <div className="text-sm font-bold text-ink">{managerUser.name}</div>
                <div className="text-xs text-muted flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5" /> {managerUser.phone}
                </div>
                <div className="text-xs text-muted flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5" /> {managerUser.email}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
