import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Modal } from '../common/Modal';
import { useAppData } from '../../contexts/AppDataContext';
import { PropertyType, UnitStatus } from '../../types';

const propSchema = z.object({
  name: z.string().min(2, 'Property name is required'),
  type: z.enum(['Apartment', 'Independent House', 'Villa', 'Commercial']),
  address: z.string().min(4, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pinCode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
  description: z.string().optional(),
  totalUnits: z.coerce.number().min(1, 'At least 1 unit'),
  imageUrl: z.string().optional(),
});

export const AddPropertyModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { addProperty } = useAppData();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<z.infer<typeof propSchema>>({
    resolver: zodResolver(propSchema),
    defaultValues: {
      type: 'Apartment',
      state: 'Tamil Nadu',
      city: 'Coimbatore',
      totalUnits: 4,
      imageUrl:
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85',
    },
  });

  const onSubmit = (v: z.infer<typeof propSchema>) => {
    addProperty({
      name: v.name,
      type: v.type as PropertyType,
      address: v.address,
      city: v.city,
      state: v.state,
      pinCode: v.pinCode,
      description: v.description || '',
      totalUnits: v.totalUnits,
      imageUrl:
        v.imageUrl ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=85',
      status: 'active',
    });
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Rental Property" subtitle="Create a property profile under your organisation">
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Property Name *</label>
          <input {...register('name')} placeholder="e.g. Banyan Court – Madurai" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Property Type *</label>
          <select {...register('type')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
            <option value="Apartment">Apartment</option>
            <option value="Independent House">Independent House</option>
            <option value="Villa">Villa</option>
            <option value="Commercial">Commercial</option>
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Number of Units *</label>
          <input type="number" {...register('totalUnits')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Address *</label>
          <input {...register('address')} placeholder="Door No, Street, Locality" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          {errors.address && <p className="text-xs text-rose-600 mt-1">{errors.address.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">City *</label>
          <input {...register('city')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">State *</label>
          <input {...register('state')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">PIN Code *</label>
          <input {...register('pinCode')} placeholder="641011" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          {errors.pinCode && <p className="text-xs text-rose-600 mt-1">{errors.pinCode.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Image URL (optional)</label>
          <input {...register('imageUrl')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Description</label>
          <textarea rows={2} {...register('description')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" placeholder="Key amenities and notes" />
        </div>
        <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark">Save Property</button>
        </div>
      </form>
    </Modal>
  );
};

const unitSchema = z.object({
  propertyId: z.string().min(1),
  unitNumber: z.string().min(1, 'Unit number is required'),
  floor: z.string().min(1),
  unitType: z.string().min(1),
  bedrooms: z.coerce.number().min(0),
  monthlyRent: z.coerce.number().positive('Rent must be > 0'),
  status: z.enum(['occupied', 'vacant', 'reserved', 'under_maintenance']),
});

export const AddUnitModal: React.FC<{ open: boolean; onClose: () => void; defaultPropertyId?: string }> = ({
  open,
  onClose,
  defaultPropertyId,
}) => {
  const { properties, addUnit } = useAppData();
  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof unitSchema>>({
    resolver: zodResolver(unitSchema),
    defaultValues: {
      propertyId: defaultPropertyId || properties[0]?.id || '',
      floor: '1st Floor',
      unitType: '2 BHK',
      bedrooms: 2,
      monthlyRent: 15000,
      status: 'vacant',
    },
  });

  const onSubmit = (v: z.infer<typeof unitSchema>) => {
    addUnit({
      propertyId: v.propertyId,
      unitNumber: v.unitNumber,
      floor: v.floor,
      unitType: v.unitType,
      bedrooms: v.bedrooms,
      monthlyRent: v.monthlyRent,
      status: v.status as UnitStatus,
    });
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Rental Unit">
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Property *</label>
          <select {...register('propertyId')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
            {properties.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Unit Number *</label>
          <input {...register('unitNumber')} placeholder="e.g. C-301" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          {errors.unitNumber && <p className="text-xs text-rose-600 mt-1">{errors.unitNumber.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Floor *</label>
          <input {...register('floor')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Unit Type *</label>
          <input {...register('unitType')} placeholder="2 BHK / Shop" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Bedrooms</label>
          <input type="number" {...register('bedrooms')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Monthly Rent (₹) *</label>
          <input type="number" {...register('monthlyRent')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Status *</label>
          <select {...register('status')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
            <option value="vacant">Vacant</option>
            <option value="reserved">Reserved</option>
            <option value="under_maintenance">Under Maintenance</option>
            <option value="occupied">Occupied</option>
          </select>
        </div>
        <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark">Save Unit</button>
        </div>
      </form>
    </Modal>
  );
};

const tenantSchema = z.object({
  name: z.string().min(2, 'Tenant name is required'),
  phone: z.string().min(8, 'Phone number is required'),
  email: z.string().email('Valid email required'),
  permanentAddress: z.string().min(4, 'Permanent address required'),
  unitId: z.string().min(1, 'Select a vacant/available unit'),
  startDate: z.string().min(1),
  endDate: z.string().min(1),
  monthlyRent: z.coerce.number().positive(),
  depositExpected: z.coerce.number().min(0),
  openingBalance: z.coerce.number().min(0),
});

export const AddTenantModal: React.FC<{ open: boolean; onClose: () => void }> = ({
  open,
  onClose,
}) => {
  const { units, properties, addTenantWithTenancy } = useAppData();
  const [serverError, setServerError] = React.useState('');

  const availableUnits = units.filter((u) => u.status === 'vacant' || u.status === 'reserved');

  const { register, handleSubmit, reset, formState: { errors } } = useForm<z.infer<typeof tenantSchema>>({
    resolver: zodResolver(tenantSchema),
    defaultValues: {
      unitId: availableUnits[0]?.id || units[0]?.id || '',
      startDate: '2026-12-15',
      endDate: '2027-11-14',
      monthlyRent: availableUnits[0]?.monthlyRent || 12000,
      depositExpected: 50000,
      openingBalance: 0,
    },
  });

  const onSubmit = (v: z.infer<typeof tenantSchema>) => {
    const unit = units.find((u) => u.id === v.unitId);
    if (!unit) return;
    const res = addTenantWithTenancy({
      name: v.name,
      phone: v.phone,
      email: v.email,
      permanentAddress: v.permanentAddress,
      propertyId: unit.propertyId,
      unitId: unit.id,
      startDate: v.startDate,
      endDate: v.endDate,
      monthlyRent: v.monthlyRent,
      depositExpected: v.depositExpected,
      openingBalance: v.openingBalance,
    });
    if (!res.ok) {
      setServerError(res.error || 'Could not assign tenancy.');
      return;
    }
    setServerError('');
    reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Add Tenant & Tenancy" subtitle="Includes optional opening balance for existing mid-lease tenants" maxWidthClass="max-w-2xl">
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {serverError && (
          <div className="sm:col-span-2 p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-800">
            {serverError}
          </div>
        )}
        <div>
          <label className="block text-xs font-bold mb-1">Tenant Full Name *</label>
          <input {...register('name')} placeholder="e.g. Prakash Raj" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          {errors.name && <p className="text-xs text-rose-600 mt-1">{errors.name.message}</p>}
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Phone *</label>
          <input {...register('phone')} placeholder="+91 98422 00000" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Email *</label>
          <input type="email" {...register('email')} placeholder="tenant@example.in" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Assign Property & Unit *</label>
          <select {...register('unitId')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl bg-white">
            {units.map((u) => {
              const p = properties.find((pr) => pr.id === u.propertyId);
              return (
                <option key={u.id} value={u.id}>
                  {p?.name} · {u.unitNumber} ({u.status})
                </option>
              );
            })}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Permanent Address *</label>
          <input {...register('permanentAddress')} placeholder="Full permanent address" className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Tenancy Start Date *</label>
          <input type="date" {...register('startDate')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Tenancy End Date *</label>
          <input type="date" {...register('endDate')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Monthly Rent (₹) *</label>
          <input type="number" {...register('monthlyRent')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div>
          <label className="block text-xs font-bold mb-1">Security Deposit Expected (₹)</label>
          <input type="number" {...register('depositExpected')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-bold mb-1">Opening Rent Arrears / Balance (₹)</label>
          <input type="number" {...register('openingBalance')} className="w-full px-3.5 py-2.5 text-sm border border-border rounded-xl" />
          <p className="text-[11px] text-muted mt-1">For existing mid-lease tenants joining Rentara. Creates a separate opening balance due.</p>
        </div>
        <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-xl border border-border text-sm font-semibold">Cancel</button>
          <button type="submit" className="px-5 py-2 rounded-xl bg-olive text-white text-sm font-bold hover:bg-olive-dark">Save Tenant & Tenancy</button>
        </div>
      </form>
    </Modal>
  );
};
