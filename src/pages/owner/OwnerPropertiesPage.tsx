import React, { useMemo, useState } from 'react';
import { Building2, Edit3, Eye, LayoutGrid, List, MapPin, Plus, Search } from 'lucide-react';
import { useAppData } from '../../contexts/AppDataContext';
import { useAuth } from '../../contexts/AuthContext';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { Modal } from '../../components/common/Modal';
import { AddPropertyModal } from '../../components/modals/PropertyUnitModals';
import { formatINR } from '../../utils/format';
import { Property } from '../../types';

export const PropertiesPage: React.FC = () => {
  const { currentMembership } = useAuth();
  const { properties, units, updateProperty } = useAppData();
  const isOwner = currentMembership?.role === 'owner';

  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [openAdd, setOpenAdd] = useState(false);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);

  const cities = useMemo(() => Array.from(new Set(properties.map((p) => p.city))), [properties]);

  const filtered = useMemo(() => {
    return properties.filter((p) => {
      const q = query.toLowerCase();
      const matchesQuery =
        !q || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || p.address.toLowerCase().includes(q);
      const matchesCity = cityFilter === 'all' || p.city === cityFilter;
      const matchesType = typeFilter === 'all' || p.type === typeFilter;
      return matchesQuery && matchesCity && matchesType;
    });
  }, [properties, query, cityFilter, typeFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={isOwner ? 'Portfolio' : 'Assigned Portfolio'}
        title={isOwner ? 'Properties' : 'Assigned Properties'}
        subtitle={
          isOwner
            ? 'Manage residential buildings, houses, and unit capacities across your organisation.'
            : 'Scoped view showing only properties assigned to you by the Owner.'
        }
        actions={
          isOwner ? (
            <button
              type="button"
              onClick={() => setOpenAdd(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-olive text-white text-xs font-bold hover:bg-olive-dark"
            >
              <Plus className="w-4 h-4" /> Add Property
            </button>
          ) : undefined
        }
      />

      {/* Search & Filter Bar */}
      <div className="bg-white border border-border rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search property name, city, address..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-border rounded-xl focus:border-olive focus:outline-none"
            />
          </div>
          <select
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-border rounded-xl bg-white"
          >
            <option value="all">All Cities</option>
            {cities.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-border rounded-xl bg-white"
          >
            <option value="all">All Types</option>
            <option value="Apartment">Apartment</option>
            <option value="Independent House">Independent House</option>
            <option value="Villa">Villa</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>

        <div className="inline-flex items-center rounded-xl border border-border p-0.5 self-end md:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-olive text-white' : 'text-muted'}`}
            aria-label="Grid view"
          >
            <LayoutGrid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-olive text-white' : 'text-muted'}`}
            aria-label="List view"
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Building2}
          title="No properties found"
          description="Try clearing your filters or add a new rental property to your organisation."
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filtered.map((prop) => {
            const pUnits = units.filter((u) => u.propertyId === prop.id);
            const occ = pUnits.filter((u) => u.status === 'occupied').length;
            const potential = pUnits.reduce((s, u) => s + u.monthlyRent, 0);

            return (
              <div
                key={prop.id}
                className="bg-white border border-border rounded-2xl overflow-hidden shadow-card flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-44">
                    <img src={prop.imageUrl} alt={prop.name} className="w-full h-full object-cover" />
                    <div className="absolute top-3 right-3">
                      <StatusBadge status={prop.status} />
                    </div>
                  </div>
                  <div className="p-5 space-y-3">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-olive">
                        {prop.type}
                      </div>
                      <h3 className="text-base font-bold text-ink mt-0.5">{prop.name}</h3>
                      <p className="text-xs text-muted flex items-center gap-1 mt-1">
                        <MapPin className="w-3.5 h-3.5 shrink-0" /> {prop.address}, {prop.city}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border text-xs">
                      <div>
                        <span className="text-muted block">Units</span>
                        <strong className="text-ink">{pUnits.length || prop.totalUnits}</strong>
                      </div>
                      <div>
                        <span className="text-muted block">Occupancy</span>
                        <strong className="text-olive-dark">
                          {occ}/{pUnits.length}
                        </strong>
                      </div>
                      <div>
                        <span className="text-muted block">Rent Potential</span>
                        <strong className="text-ink">{formatINR(potential)}</strong>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="px-5 py-3.5 bg-canvas/50 border-t border-border flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedProperty(prop)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-olive-dark hover:underline"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => setEditingProperty(prop)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-white text-xs font-semibold hover:bg-canvas"
                    >
                      <Edit3 className="w-3.5 h-3.5" /> Edit
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white border border-border rounded-2xl overflow-x-auto shadow-card">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-border bg-sage/60 text-[11px] font-bold uppercase text-muted">
                <th className="py-3 px-4">Property</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Location</th>
                <th className="py-3 px-4">Occupancy</th>
                <th className="py-3 px-4">Rental Potential</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filtered.map((prop) => {
                const pUnits = units.filter((u) => u.propertyId === prop.id);
                const occ = pUnits.filter((u) => u.status === 'occupied').length;
                const potential = pUnits.reduce((s, u) => s + u.monthlyRent, 0);
                return (
                  <tr key={prop.id} className="hover:bg-canvas/50">
                    <td className="py-3.5 px-4 font-bold text-ink">{prop.name}</td>
                    <td className="py-3.5 px-4 text-muted">{prop.type}</td>
                    <td className="py-3.5 px-4 text-muted">{prop.city}, {prop.state}</td>
                    <td className="py-3.5 px-4 font-semibold">{occ} / {pUnits.length}</td>
                    <td className="py-3.5 px-4 font-bold">{formatINR(potential)}</td>
                    <td className="py-3.5 px-4"><StatusBadge status={prop.status} /></td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button type="button" onClick={() => setSelectedProperty(prop)} className="text-xs font-bold text-olive hover:underline">
                        View
                      </button>
                      {isOwner && (
                        <button type="button" onClick={() => setEditingProperty(prop)} className="text-xs font-bold text-ink hover:underline">
                          Edit
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <AddPropertyModal open={openAdd} onClose={() => setOpenAdd(false)} />

      {/* View Property Details Modal */}
      <Modal
        open={Boolean(selectedProperty)}
        onClose={() => setSelectedProperty(null)}
        title={selectedProperty?.name || 'Property Details'}
        subtitle={selectedProperty ? `${selectedProperty.address}, ${selectedProperty.city} - ${selectedProperty.pinCode}` : ''}
        maxWidthClass="max-w-2xl"
      >
        {selectedProperty && (
          <div className="space-y-4">
            <img src={selectedProperty.imageUrl} alt={selectedProperty.name} className="w-full h-48 object-cover rounded-xl" />
            <p className="text-sm text-muted leading-relaxed">{selectedProperty.description}</p>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-muted mb-2">Units in this Property</h4>
              <div className="border border-border rounded-xl divide-y divide-border">
                {units
                  .filter((u) => u.propertyId === selectedProperty.id)
                  .map((u) => (
                    <div key={u.id} className="p-3 flex items-center justify-between text-sm">
                      <div>
                        <span className="font-bold text-ink">{u.unitNumber}</span>
                        <span className="text-xs text-muted ml-2">
                          {u.floor} · {u.unitType}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-bold">{formatINR(u.monthlyRent)}/mo</span>
                        <StatusBadge status={u.status} />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit Property Modal */}
      {editingProperty && (
        <Modal
          open={Boolean(editingProperty)}
          onClose={() => setEditingProperty(null)}
          title="Edit Property"
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              updateProperty(editingProperty.id, {
                name: String(fd.get('name')),
                address: String(fd.get('address')),
                city: String(fd.get('city')),
                description: String(fd.get('description')),
              });
              setEditingProperty(null);
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-bold mb-1">Property Name</label>
              <input name="name" defaultValue={editingProperty.name} required className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Address</label>
              <input name="address" defaultValue={editingProperty.address} required className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">City</label>
              <input name="city" defaultValue={editingProperty.city} required className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Description</label>
              <textarea name="description" rows={3} defaultValue={editingProperty.description} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setEditingProperty(null)} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
              <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold">Save Changes</button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
