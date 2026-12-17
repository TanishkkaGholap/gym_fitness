import React, { useState } from 'react';
import { Edit2, Plus, Search, X } from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { daysUntil, formatReadableDate, todayISO } from '../../lib/dateUtils';
import { DemoMemberRecord } from '../../types/fitcore';

export const OwnerMembers: React.FC = () => {
  const { sharedDemo, addMemberByOwner, updateMemberByOwner } = useFitcore();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'active' | 'expiring' | 'expired'>('all');

  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMember, setEditingMember] = useState<DemoMemberRecord | null>(null);

  // Add Member Form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newPlanId, setNewPlanId] = useState(sharedDemo.plans[0]?.id || 'plan-monthly');
  const [newPayStatus, setNewPayStatus] = useState<'paid' | 'pending'>('paid');

  // Edit Member Form
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editPlanId, setEditPlanId] = useState('');
  const [editPayStatus, setEditPayStatus] = useState<'paid' | 'pending' | 'overdue'>('paid');

  const today = todayISO();

  const filteredMembers = sharedDemo.members.filter((m) => {
    const matchesSearch =
      m.fullName.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.phone.toLowerCase().includes(search.toLowerCase());
    if (!matchesSearch) return false;

    const daysLeft = daysUntil(m.expiryDate, today);
    if (filter === 'active') return daysLeft >= 0;
    if (filter === 'expiring') return daysLeft >= 0 && daysLeft <= 10;
    if (filter === 'expired') return daysLeft < 0;
    return true;
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    addMemberByOwner({
      fullName: newName,
      email: newEmail,
      phone: newPhone || '+91 98000 00000',
      planId: newPlanId,
      paymentStatus: newPayStatus,
    });
    setNewName('');
    setNewEmail('');
    setNewPhone('');
    setShowAddModal(false);
  };

  const openEdit = (m: DemoMemberRecord) => {
    setEditingMember(m);
    setEditName(m.fullName);
    setEditPhone(m.phone);
    setEditPlanId(m.planId);
    setEditPayStatus(m.paymentStatus);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    updateMemberByOwner(editingMember.id, {
      fullName: editName.trim() || editingMember.fullName,
      phone: editPhone.trim(),
      planId: editPlanId,
      paymentStatus: editPayStatus,
    });
    setEditingMember(null);
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Members</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            {sharedDemo.members.length} members in {sharedDemo.branding.gymName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="h-10 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--brand-accent)',
            color: 'var(--brand-accent-contrast)',
          }}
        >
          <Plus size={16} />
          <span>Add Member</span>
        </button>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by name, email or mobile..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#15161A] border border-white/10 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[var(--brand-accent)]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'expiring', label: 'Expiring Soon' },
              { id: 'expired', label: 'Expired' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3.5 h-11 rounded-xl text-xs font-semibold whitespace-nowrap border cursor-pointer ${
                filter === f.id
                  ? 'bg-white text-black border-white'
                  : 'bg-[#15161A] text-zinc-300 border-white/10'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Members List */}
      <div className="space-y-2.5">
        {filteredMembers.map((m) => {
          const daysLeft = daysUntil(m.expiryDate, today);
          const statusBadge =
            daysLeft < 0
              ? { text: 'Expired', cls: 'bg-rose-500/15 text-rose-300' }
              : daysLeft <= 10
              ? { text: `${daysLeft}d left`, cls: 'bg-amber-500/15 text-amber-300' }
              : { text: 'Active', cls: 'bg-emerald-500/15 text-emerald-300' };

          return (
            <div
              key={m.id}
              className="bg-[#15161A] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-display font-bold text-base text-white">{m.fullName}</span>
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${statusBadge.cls}`}>
                    {statusBadge.text}
                  </span>
                  {m.isCurrentUser && (
                    <span
                      className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'rgba(197, 250, 53, 0.16)',
                        color: 'var(--brand-accent)',
                      }}
                    >
                      Live Demo Session
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {m.email} • {m.phone}
                </p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-zinc-300">
                  <span>Plan: <strong>{m.planName}</strong></span>
                  <span>Expires: {formatReadableDate(m.expiryDate)}</span>
                  <span className="capitalize">
                    Payment:{' '}
                    <strong
                      className={
                        m.paymentStatus === 'paid' ? 'text-emerald-300' : 'text-amber-300'
                      }
                    >
                      {m.paymentStatus}
                    </strong>
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => openEdit(m)}
                className="h-9 px-3.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
              >
                <Edit2 size={13} />
                <span>Edit</span>
              </button>
            </div>
          );
        })}

        {filteredMembers.length === 0 && (
          <div className="bg-[#15161A] border border-white/10 rounded-2xl p-8 text-center text-sm text-zinc-400">
            No members match your search.
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddSubmit}
            className="w-full max-w-md bg-[#15161A] border border-white/15 rounded-3xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Add New Member</h2>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <input
              type="text"
              placeholder="Full name"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
            <input
              type="email"
              placeholder="Email address"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
            <input
              type="tel"
              placeholder="Mobile number"
              value={newPhone}
              onChange={(e) => setNewPhone(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Assign Plan</label>
                <select
                  value={newPlanId}
                  onChange={(e) => setNewPlanId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white"
                >
                  {sharedDemo.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Payment Status</label>
                <select
                  value={newPayStatus}
                  onChange={(e) => setNewPayStatus(e.target.value as 'paid' | 'pending')}
                  className="w-full h-10 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white"
                >
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl font-bold text-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: 'var(--brand-accent-contrast)',
              }}
            >
              Add Member
            </button>
          </form>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleEditSubmit}
            className="w-full max-w-md bg-[#15161A] border border-white/15 rounded-3xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Edit Member</h2>
              <button
                type="button"
                onClick={() => setEditingMember(null)}
                className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Full Name</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Mobile</label>
              <input
                type="tel"
                value={editPhone}
                onChange={(e) => setEditPhone(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Membership Plan</label>
                <select
                  value={editPlanId}
                  onChange={(e) => setEditPlanId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white"
                >
                  {sharedDemo.plans.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Payment Status</label>
                <select
                  value={editPayStatus}
                  onChange={(e) => setEditPayStatus(e.target.value as 'paid' | 'pending' | 'overdue')}
                  className="w-full h-10 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white"
                >
                  <option value="paid">Paid</option>
                  <option value="pending">Pending</option>
                  <option value="overdue">Overdue</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl font-bold text-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: 'var(--brand-accent-contrast)',
              }}
            >
              Save Changes
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
