import React, { useState } from 'react';
import {
  BellRing,
  Check,
  CreditCard,
  Edit2,
  Plus,
  RefreshCw,
  Tag,
  X,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { daysUntil, formatInr, formatReadableDate, todayISO } from '../../lib/dateUtils';
import { DEMO_GYM_ID } from '../../lib/supabase';
import { MembershipPlan, PaymentRecord } from '../../types/fitcore';

export const OwnerPlans: React.FC = () => {
  const { sharedDemo, savePlanByOwner } = useFitcore();
  const [editingPlan, setEditingPlan] = useState<MembershipPlan | null>(null);
  const [isNew, setIsNew] = useState(false);

  const [name, setName] = useState('');
  const [priceInr, setPriceInr] = useState('1499');
  const [durationDays, setDurationDays] = useState('30');
  const [badge, setBadge] = useState('');
  const [featuresText, setFeaturesText] = useState('Full gym access\nPersonalised workout & meal plan');
  const [isActive, setIsActive] = useState(true);

  const openEditor = (plan?: MembershipPlan) => {
    if (plan) {
      setIsNew(false);
      setEditingPlan(plan);
      setName(plan.name);
      setPriceInr(String(plan.priceInr));
      setDurationDays(String(plan.durationDays));
      setBadge(plan.badge || '');
      setFeaturesText(plan.features.join('\n'));
      setIsActive(plan.isActive);
    } else {
      setIsNew(true);
      const blank: MembershipPlan = {
        id: `plan-${Date.now()}`,
        gymId: DEMO_GYM_ID,
        name: '',
        durationDays: 30,
        priceInr: 1999,
        badge: '',
        features: ['Full gym access'],
        isActive: true,
      };
      setEditingPlan(blank);
      setName('');
      setPriceInr('1999');
      setDurationDays('30');
      setBadge('');
      setFeaturesText('Full gym floor access\nPersonalised workout & meal plan');
      setIsActive(true);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPlan || !name.trim()) return;
    savePlanByOwner({
      ...editingPlan,
      name: name.trim(),
      priceInr: Math.max(0, Number(priceInr) || 0),
      durationDays: Math.max(1, Number(durationDays) || 30),
      badge: badge.trim() || undefined,
      features: featuresText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
      isActive,
    });
    setEditingPlan(null);
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Membership Plans</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Changes sync immediately to member sign-up
          </p>
        </div>

        <button
          type="button"
          onClick={() => openEditor()}
          className="h-10 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
          style={{
            backgroundColor: 'var(--brand-accent)',
            color: 'var(--brand-accent-contrast)',
          }}
        >
          <Plus size={16} />
          <span>Create Plan</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sharedDemo.plans.map((plan) => {
          const memberCount = sharedDemo.members.filter((m) => m.planId === plan.id).length;
          return (
            <div
              key={plan.id}
              className={`bg-[#15161A] border rounded-3xl p-5 space-y-3 ${
                plan.isActive ? 'border-white/10' : 'border-white/5 opacity-60'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display font-bold text-lg text-white">{plan.name}</h2>
                    {plan.badge && (
                      <span
                        className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: 'var(--brand-accent)',
                          color: 'var(--brand-accent-contrast)',
                        }}
                      >
                        {plan.badge}
                      </span>
                    )}
                    {!plan.isActive && (
                      <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-zinc-700 text-zinc-300">
                        Hidden
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {plan.durationDays} days • {memberCount} member{memberCount === 1 ? '' : 's'}
                  </p>
                </div>

                <div className="text-right">
                  <div className="font-display text-xl font-bold text-white">
                    {formatInr(plan.priceInr)}
                  </div>
                </div>
              </div>

              <ul className="space-y-1 text-xs text-zinc-300">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <Tag size={12} style={{ color: 'var(--brand-accent)' }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    savePlanByOwner({ ...plan, isActive: !plan.isActive })
                  }
                  className="h-9 px-3 rounded-xl bg-white/6 hover:bg-white/12 text-xs font-semibold text-zinc-300 cursor-pointer"
                >
                  {plan.isActive ? 'Pause Plan' : 'Activate'}
                </button>
                <button
                  type="button"
                  onClick={() => openEditor(plan)}
                  className="h-9 px-3.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit2 size={13} />
                  <span>Edit Price / Duration</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {editingPlan && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="w-full max-w-md bg-[#15161A] border border-white/15 rounded-3xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">
                {isNew ? 'Create Membership Plan' : 'Edit Plan'}
              </h2>
              <button
                type="button"
                onClick={() => setEditingPlan(null)}
                className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Plan Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                placeholder="e.g. Quarterly Pro"
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Price (₹)</label>
                <input
                  type="number"
                  min={0}
                  value={priceInr}
                  onChange={(e) => setPriceInr(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Duration (Days)</label>
                <input
                  type="number"
                  min={1}
                  value={durationDays}
                  onChange={(e) => setDurationDays(e.target.value)}
                  required
                  className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Badge (optional)</label>
              <input
                type="text"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                placeholder="e.g. Most Popular"
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Included perks (one per line)</label>
              <textarea
                rows={3}
                value={featuresText}
                onChange={(e) => setFeaturesText(e.target.value)}
                className="w-full p-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl font-bold text-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: 'var(--brand-accent-contrast)',
              }}
            >
              Save Plan
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export const OwnerPaymentsRenewals: React.FC = () => {
  const {
    sharedDemo,
    recordPaymentByOwner,
    markPaymentPaid,
    extendMemberMembership,
    sendMemberReminder,
  } = useFitcore();

  const [subTab, setSubTab] = useState<'payments' | 'renewals'>('payments');
  const [showPayModal, setShowPayModal] = useState(false);

  const [payMemberId, setPayMemberId] = useState(sharedDemo.members[0]?.id || '');
  const [payAmount, setPayAmount] = useState('1499');
  const [payMethod, setPayMethod] = useState<PaymentRecord['method']>('UPI');
  const [payStatus, setPayStatus] = useState<'paid' | 'pending'>('paid');
  const [toast, setToast] = useState<string | null>(null);

  const today = todayISO();
  const monthPrefix = today.slice(0, 7);
  const monthlyRevenue = sharedDemo.payments
    .filter((p) => p.status === 'paid' && p.date.startsWith(monthPrefix))
    .reduce((sum, p) => sum + p.amountInr, 0);
  const pendingTotal = sharedDemo.payments
    .filter((p) => p.status === 'pending')
    .reduce((sum, p) => sum + p.amountInr, 0);

  const expiringMembers = sharedDemo.members
    .filter((m) => daysUntil(m.expiryDate, today) <= 14)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

  const pendingRequests = sharedDemo.renewalRequests.filter((r) => r.status === 'pending');

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    recordPaymentByOwner({
      memberId: payMemberId,
      amountInr: Math.max(0, Number(payAmount) || 0),
      method: payMethod,
      status: payStatus,
    });
    setShowPayModal(false);
    notify('Payment recorded successfully.');
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Payments &amp; Renewals</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Track revenue, pending dues &amp; expiring plans
          </p>
        </div>

        <div className="flex bg-[#15161A] border border-white/10 rounded-xl p-1">
          <button
            type="button"
            onClick={() => setSubTab('payments')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              subTab === 'payments' ? 'bg-white text-black' : 'text-zinc-400'
            }`}
          >
            Payments
          </button>
          <button
            type="button"
            onClick={() => setSubTab('renewals')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
              subTab === 'renewals' ? 'bg-white text-black' : 'text-zinc-400'
            }`}
          >
            Renewals ({expiringMembers.length + pendingRequests.length})
          </button>
        </div>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 text-xs font-semibold text-white">
          {toast}
        </div>
      )}

      {subTab === 'payments' ? (
        <>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4">
              <div className="text-xs text-zinc-400">Monthly Revenue (Paid)</div>
              <div className="font-display text-2xl font-bold mt-1" style={{ color: 'var(--brand-accent)' }}>
                {formatInr(monthlyRevenue)}
              </div>
            </div>
            <div className="bg-[#15161A] border border-white/10 rounded-2xl p-4">
              <div className="text-xs text-zinc-400">Pending Collections</div>
              <div className="font-display text-2xl font-bold mt-1 text-amber-300">
                {formatInr(pendingTotal)}
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setShowPayModal(true)}
              className="h-10 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: 'var(--brand-accent-contrast)',
              }}
            >
              <Plus size={16} />
              <span>Record Payment</span>
            </button>
          </div>

          <div className="space-y-2.5">
            {sharedDemo.payments.map((pay) => (
              <div
                key={pay.id}
                className="bg-[#15161A] border border-white/10 rounded-2xl p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CreditCard size={14} className="text-zinc-400" />
                    <span className="font-semibold text-sm text-white truncate">{pay.memberName}</span>
                    <span
                      className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full ${
                        pay.status === 'paid'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {pay.status}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1">
                    {pay.planName} • {pay.method} • {formatReadableDate(pay.date)}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-display font-bold text-base text-white">
                    {formatInr(pay.amountInr)}
                  </span>
                  {pay.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => {
                        markPaymentPaid(pay.id);
                        notify(`Marked ${pay.memberName}'s payment as paid.`);
                      }}
                      className="h-8 px-3 rounded-xl bg-emerald-500/20 text-emerald-300 text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Check size={13} />
                      <span>Mark Paid</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="space-y-4">
          {/* Member-submitted renewal requests */}
          {pendingRequests.length > 0 && (
            <section className="space-y-2.5">
              <h2 className="font-display font-bold text-base">Member Renewal Requests</h2>
              {pendingRequests.map((req) => (
                <div
                  key={req.id}
                  className="bg-[#181B14] border border-[var(--brand-accent)]/35 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-white">{req.memberName}</div>
                    <p className="text-xs text-zinc-300 mt-0.5">
                      Requested renewal for {req.currentPlanName} on {formatReadableDate(req.requestedAt)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      extendMemberMembership(req.memberId, undefined, req.id);
                      notify(`Extended ${req.memberName}'s membership!`);
                    }}
                    className="h-9 px-4 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
                    style={{
                      backgroundColor: 'var(--brand-accent)',
                      color: 'var(--brand-accent-contrast)',
                    }}
                  >
                    <RefreshCw size={13} />
                    <span>Approve &amp; Extend</span>
                  </button>
                </div>
              ))}
            </section>
          )}

          {/* Expiring Soon */}
          <section className="space-y-2.5">
            <h2 className="font-display font-bold text-base">
              Memberships Expiring Soon / Expired ({expiringMembers.length})
            </h2>
            {expiringMembers.map((m) => {
              const daysLeft = daysUntil(m.expiryDate, today);
              return (
                <div
                  key={m.id}
                  className="bg-[#15161A] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="font-semibold text-sm text-white">{m.fullName}</div>
                    <p className="text-xs text-zinc-400 mt-0.5">
                      {m.planName} •{' '}
                      <span className={daysLeft < 0 ? 'text-rose-300' : 'text-amber-300'}>
                        {daysLeft < 0
                          ? `Expired ${Math.abs(daysLeft)}d ago`
                          : `Expires in ${daysLeft}d (${formatReadableDate(m.expiryDate)})`}
                      </span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        sendMemberReminder(
                          m.id,
                          `Friendly reminder from ${sharedDemo.branding.gymName}: your ${m.planName} expires soon. Renew at the desk anytime!`
                        );
                        notify(`In-app renewal reminder sent to ${m.fullName}.`);
                      }}
                      className="h-9 px-3 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <BellRing size={13} />
                      <span>Remind</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        extendMemberMembership(m.id);
                        notify(`Extended ${m.fullName}'s membership!`);
                      }}
                      className="h-9 px-3.5 rounded-xl font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--brand-accent)',
                        color: 'var(--brand-accent-contrast)',
                      }}
                    >
                      <RefreshCw size={13} />
                      <span>Extend</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </section>
        </div>
      )}

      {/* Record Payment Modal */}
      {showPayModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordPayment}
            className="w-full max-w-md bg-[#15161A] border border-white/15 rounded-3xl p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display font-bold text-lg">Record Payment</h2>
              <button
                type="button"
                onClick={() => setShowPayModal(false)}
                className="w-8 h-8 rounded-lg bg-white/8 flex items-center justify-center cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Member</label>
              <select
                value={payMemberId}
                onChange={(e) => setPayMemberId(e.target.value)}
                className="w-full h-11 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
              >
                {sharedDemo.members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.planName})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Amount (₹)</label>
              <input
                type="number"
                min={0}
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                required
                className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Method</label>
                <select
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentRecord['method'])}
                  className="w-full h-10 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs text-white"
                >
                  <option value="UPI">UPI</option>
                  <option value="Card">Card</option>
                  <option value="Cash">Cash</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Status</label>
                <select
                  value={payStatus}
                  onChange={(e) => setPayStatus(e.target.value as 'paid' | 'pending')}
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
              Save Payment
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
